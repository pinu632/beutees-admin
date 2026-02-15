import { gql } from '@apollo/client';

export const GET_ALL_CAMPAIGNS = gql`
    query AllCampaigns {
        allCampaigns {
            _id
            title
            description
            type
            imageUrl
            startDate
            endDate
            isActive
            link
            platform
            couponCode
            minOrderValue
            impressions
            clicks
            conversions
            createdAt
            updatedAt
            discount {
                type
                value
                maxDiscount
            }
            applicableCategories {
                _id
                name
                image
                description
            }
            applicableProducts {
                _id
                title
                description
                sellerId
                images
                tags
                ingredients
                skinType
                howToUse
                price
                discountPrice
                ratingAverage
                ratingCount
                isActive
                createdAt
                updatedAt
            }
        }
    }
`;

export const GET_ALL_BANNERS = gql`
    query AllCampaigns {
        allBanners {
            _id
            title
            description
            imageUrl
            imageStyle
            leftSideWidth
            rightSideWidth
            ctaText
            ctaLink
            backgroundColor
            accentColor
            isActive
            createdAt
            updatedAt
        }
    }
`;
