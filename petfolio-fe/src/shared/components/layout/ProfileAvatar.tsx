interface ProfileAvatarProps {
    imageUrl?: string;
    name: string;
    size?: 'small' | 'medium' | 'large';
}

const sizeClasses = {
    small: 'w-10 h-10 text-base',       // 네비게이션 바
    medium: 'w-16 h-16 text-2xl',       // 마이페이지
    large: 'w-24 h-24 text-3xl',        // 동물 프로필
};

export default function ProfileAvatar({ imageUrl, name, size = 'small' }: ProfileAvatarProps) {
    const initial = name.charAt(0).toUpperCase();

    return (
        <div
            className={`rounded-full overflow-hidden flex justify-center items-center shrink-0
                ${sizeClasses[size]}
                ${imageUrl ? 'bg-transparent' : 'bg-[var(--color-pet-accent)]'}`}
        >
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={`${name} 프로필`}
                    className="w-full h-full object-cover"
                />
            ) : (
                <span className="text-white font-semibold">
                    {initial}
                </span>
            )}
        </div>
    );
}