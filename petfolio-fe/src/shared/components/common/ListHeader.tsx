import React, { ReactNode } from 'react';

interface ListHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    discriptionPosition?: 'top' | 'bottom';
    right?: ReactNode;
    rightAlignment?: 'center' | 'bottom';
}

const ListHeaderMain = ({
    title,
    description,
    descriptionPosition = 'top',
    right,
    rightAlignment = 'center',
}: ListHeaderProp) => {
    return (
        <div className={`flex justify-between px-6 py-4 ${rightAlignment === 'center' ? 'items-center' : 'items-end'}`}>
            <div className='flex flex-col gap-1'>
                {descriptionPosition === 'top' && description}
                {title}
                {descriptionPosition === 'bottom' && description}
            </div>

            {right && (
                <div className='flex-shrink-0 ml-4'>
                    {right}
                </div>
            )}
        </div>
    );
};

const TitleParagraph = ({
    children,
    fontWeight = 'bold',
    color = 'text-gray-800'
}: {
    children: ReactNode; fontWeight?: 'bold' | 'medium' | 'regular'; 
})