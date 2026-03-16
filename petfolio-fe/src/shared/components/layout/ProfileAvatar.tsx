interface ProfileAvatarProps {
    imageUrl?: string;
    name: string;
    size?: 'small' | 'medium' | 'large';
}

const sizeMap = {
    small: { width: '2.5rem', height: '2.5rem', fontSize: '1rem' },     // 네비게이션 바
    medium: { width: '4rem', height: '4rem', fontSize: '1.5rem' },      // 마이페이지
    large: { width: '6rem', height: '6rem', fontSize: '2rem' },         // 동물 프로필
};

export default function ProfileAvatar({ imageUrl, name, size = 'small' }: ProfileAvatarProps) {
    const { width, height, fontSize } = sizeMap[size];
    const initial = name.charAt(0).toUpperCase();

    return (
        <div
            style={{
                width,
                height,
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: imageUrl ? 'transparent' : '#C4956A',
                flexShrink: 0,
            }}
        >
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={`${name} 프로필`}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                    }}
                />
            ) : (
                <span
                    style={{
                        color: '#FFFFFF',
                        fontSize,
                        fontWeight: 600,
                    }}
                >
                    {initial}
                </span>
            )}
        </div>
    );
}