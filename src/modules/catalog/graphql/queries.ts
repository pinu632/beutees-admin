import { gql } from '@apollo/client';

export const GET_CATEGORIES = gql`
  query Categories {
    categories {
      _id
      name
      image
      description
    }
  }
`;

export const GET_BRANDS = gql`
  query Brands {
    brands {
      _id
      name
      logo
      description
      isActive
    }
  }
`;

export const GET_PRODUCTS = gql`
  query Products($page: Int, $limit: Int, $search: String, $category: [String], $brand: [String], $minPrice: Float, $maxPrice: Float, $sort: String) {
    products(page: $page, limit: $limit, search: $search, category: $category, brand: $brand, minPrice: $minPrice, maxPrice: $maxPrice, sort: $sort) {
      _id
      title
      description
      images
      price
      discountPrice
      ratingAverage
      ratingCount
      isActive
      brandId {
        name
      }
      categoryId {
        name
      }
    }
  }
`;

export const GET_PRODUCT = gql`
  query Product($id: ID!) {
    product(id: $id) {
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
      brandId {
        name
      }
      categoryId {
        name
      }
      seller {
        storeName
        ownerName
        address {
          city
          state
        }
      }
    }
  }
`;

export const GET_ALL_INVENTORY = gql`
  query AllInventory {
    allInventory {
      _id
      productId
      sellerId
      currentStock
      reservedStock
      warehouseLocation
      seller {
        _id
        storeName
        ownerName
        address {
          city
          state
        }
      }
      product {
        images
        brandId {
          name
        }
        title
      }
    }
  }
`;
