package com.ssafy.petfolio.domain.card.projection.consumable.service;

import com.ssafy.petfolio.domain.card.projection.consumable.dto.request.ConsumableRegisterRequest;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.request.ConsumableUpdateRequest;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableDetailResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableListResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableRegisterResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.entity.Consumable;
import com.ssafy.petfolio.domain.card.projection.consumable.entity.PetConsumable;
import com.ssafy.petfolio.domain.card.projection.consumable.repository.ConsumableRepository;
import com.ssafy.petfolio.domain.card.projection.consumable.repository.PetConsumableRepository;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.repository.CategoryRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConsumableService {

    private final ConsumableRepository consumableRepository;
    private final PetConsumableRepository petConsumableRepository;
    private final CategoryRepository categoryRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;

    @Transactional
    public ConsumableRegisterResponse createConsumable(Integer userId, ConsumableRegisterRequest request) {

        UserGroup userGroup = getValidUserGroup(userId);
        Category category = getCategory(request.getCategoryId());

        Consumable consumable = Consumable.builder()
                .category(category)
                .userGroup(userGroup)
                .name(request.getName())
                .purchaseCycleDays(request.getPurchaseCycleDays())
                .lastPurchaseDate(request.getLastPurchaseDate())
                .nextPurchaseDate(request.getNextPurchaseDate())
                .purchaseUrl(request.getPurchaseUrl())
                .build();

        Consumable savedConsumable = consumableRepository.save(consumable);
        assignPetsToConsumable(savedConsumable, request.getPetIds());

        return new ConsumableRegisterResponse(savedConsumable.getId());
    }

    public List<ConsumableListResponse> getConsumables(Integer userId) {

        UserGroup userGroup = getValidUserGroup(userId);
        List<Consumable> consumables = consumableRepository.findAllByUserGroupWithCategory(userGroup);

        return consumables.stream()
                .map(ConsumableListResponse::from)
                .collect(Collectors.toList());
    }

    public ConsumableDetailResponse getConsumableDetail(Integer userId, Integer consumableId) {

        UserGroup userGroup = getValidUserGroup(userId);
        Consumable consumable = getAuthorizedConsumableWithCategory(consumableId, userGroup);
        List<PetConsumable> petConsumables = petConsumableRepository.findAllByConsumableWithPet(consumable);
        List<Pet> mappedPets = petConsumables.stream()
                .map(PetConsumable::getPet)
                .toList();

        return ConsumableDetailResponse.of(consumable, mappedPets);
    }

    @Transactional
    public void updateConsumable(Integer userId, Integer consumableId, ConsumableUpdateRequest request) {
        UserGroup userGroup = getValidUserGroup(userId);
        Consumable consumable = getAuthorizedConsumable(consumableId, userGroup);
        Category category = consumable.getCategory();
        List<Integer> petIds = request.getPetIds();

        if (request.getCategoryId() != null) {
            category = getCategory(request.getCategoryId());
        }

        consumable.update(
            category,
            request.getName() != null ? request.getName() : consumable.getName(),
            request.getPurchaseCycleDays() != null ? request.getPurchaseCycleDays() : consumable.getPurchaseCycleDays(),
            request.getLastPurchaseDate() != null ? request.getLastPurchaseDate() : consumable.getLastPurchaseDate(),
            request.getNextPurchaseDate() != null ? request.getNextPurchaseDate() : consumable.getNextPurchaseDate(),
            request.getPurchaseUrl() != null ? request.getPurchaseUrl() : consumable.getPurchaseUrl()
        );

        if (petIds == null) {
            return;
        }
        petConsumableRepository.deleteAllByConsumable(consumable);
        assignPetsToConsumable(consumable, petIds);

    }

    @Transactional
    public void deleteConsumable(Integer userId, Integer consumableId) {

        UserGroup userGroup = getValidUserGroup(userId);
        Consumable consumable = getAuthorizedConsumable(consumableId, userGroup);

        petConsumableRepository.deleteAllByConsumable(consumable);
        consumableRepository.delete(consumable);
    }

    // --

    private UserGroup getValidUserGroup(Integer userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (user.getUserGroup() == null) {
            throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);
        }
        return user.getUserGroup();
    }

    private Category getCategory(Integer categoryId) {
        return categoryRepository.findById(categoryId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.CATEGORY_NOT_FOUND));
    }

    private Consumable getAuthorizedConsumable(Integer consumableId, UserGroup userGroup) {
        Consumable consumable = consumableRepository.findById(consumableId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.CONSUMABLE_NOT_FOUND));

        validateOwnership(consumable, userGroup);
        return consumable;
    }

    private Consumable getAuthorizedConsumableWithCategory(Integer consumableId, UserGroup userGroup) {
        Consumable consumable = consumableRepository.findByIdWithCategoryAndGroup(consumableId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.CONSUMABLE_NOT_FOUND));

        validateOwnership(consumable, userGroup);
        return consumable;
    }

    private void validateOwnership(Consumable consumable, UserGroup userGroup) {
        if (!consumable.isOwnedBy(userGroup)) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }
    }

    private void assignPetsToConsumable(Consumable consumable, List<Integer> petIds) {
        if (petIds == null || petIds.isEmpty()) {
            return;
        }

        long uniquePetIdsCount = petIds.stream().distinct().count();

        List<Pet> pets = petRepository.findAllById(petIds);

        // 존재하지 않는 펫 ID 검사
        if (pets.size() != uniquePetIdsCount) {
            throw new BusinessException(GlobalErrorCode.PET_NOT_FOUND);
        }

        List<PetConsumable> petConsumables = pets.stream()
            .map(pet -> PetConsumable.builder()
                .consumable(consumable)
                .pet(pet)
                .build())
            .collect(Collectors.toList());

        petConsumableRepository.saveAll(petConsumables);
    }


}
