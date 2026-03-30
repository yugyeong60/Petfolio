BREED_NAME_MAP = {
    "말티즈": "maltese",
    "푸들": "poodle",
    "믹스견": "mixed breed dog",
    "포메라니안": "pomeranian",
    "비숑 프리제": "bichon frise",
    "치와와": "chihuahua",
    "시추": "shih tzu",
    "요크셔테리어": "yorkshire terrier",
    "닥스훈트": "dachshund",
    "페키니즈": "pekingese",
    "시바이누": "shiba inu",
    "미니어쳐 슈나우져": "miniature schnauzer",
    "제페니즈 스피츠": "japanese spitz",
    "불독": "bulldog",
    "웰시코기 펨브로크": "welsh corgi pembroke",
    "보더콜리": "border collie",
    "아메리칸 코커스파니엘": "american cocker spaniel",
    "비글": "beagle",
    "말라뮤트": "alaskan malamute",
    "도베르만": "doberman",
    "롯트와일러": "rottweiler",
    "러프콜리": "rough collie",
    "사모예드": "samoyed",
    "셰퍼트": "german shepherd",
    "허스키": "siberian husky",
    "골든리트리버": "golden retriever",
    "진도개": "jindo",
    "삽살개": "sapsali",
    "제주개": "jeju dog",
    "풍산개": "pungsan dog",
    "코리안숏헤어": "korean shorthair",
    "아메리칸숏헤어": "american shorthair",
    "러시안블루": "russian blue",
    "페르시안": "persian",
    "스코티쉬폴드": "scottish fold",
    "샴": "siamese",
    "터키쉬앙고라": "turkish angora",
    "노르웨이숲": "norwegian forest cat",
    "랙돌": "ragdoll",
}

def map_breed_to_english(breed_ko: str) -> str:
    if not breed_ko:
        return breed_ko

    breed_ko = breed_ko.strip()
    return BREED_NAME_MAP.get(breed_ko, breed_ko)