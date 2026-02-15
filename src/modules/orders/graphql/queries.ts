import { gql } from "@apollo/client";

export const GET_ALL_ORDERS = gql`
    query AllOrders {
        allOrders {
            _id
            userId
            totalAmount
            paymentStatus
            createdAt
            user {
                name
                email
            }
            orderItems {
                productId
                status
                product {
                    title
                    brandId {
                        name
                    }
                }
            }
        }
    }
`;

export const GET_READY_TO_SHIP_ORDERS = gql`
    query AllSellerOrders($status: String) {
        allSellerOrders(status: $status) {
            status
            results
            total
            PageNum
            pageSize
            data {
                _id
                parentOrderId
                parentOrder{
                  shippingAddress {
                    fullName
                    addressLine1
                    addressLine2
                    city
                    state
                    country
                    pincode
                    phone
                    type
                }}
                userId
                items {
                    productId
                    titleSnapshot
                    priceSnapshot
                    quantity
                    variantId
                        product {
                            brandId {
                                name
                            }
                            seller {
                                _id
                                storeName
                                ownerName
                                address {
                                    city
                                    state
                            }
                        }
                        images
                    }
                }
                statusHistory {
                    status
                    date
                }
                status
              
                user {
                    name
                    email
                }
            }
        }
    }
`;

export const GET_ORDER_DETAILS = gql`
    query Order($id: ID!) {
        order(id: $id) {
            _id
            userId
            totalAmount
            status
            paymentStatus
            createdAt
            user {
                _id
                name
                email
                role
                isEmailVerified
            }
            orderItems {
                _id
                productId
                titleSnapshot
                price
                quantity
                status
                refundAmount
                statusHistory {
                    status
                    date
                }
                product {
                    _id
                    title
                    images
                    discountPrice
                    brandId {
                        name
                    }
                    categoryId {
                        name
                        image
                    }
                    seller {
                        _id
                        storeName
                        ownerName
                        email
                        address {
                            city
                            state
                        }
                    }
                }
            }
            shippingAddress {
                fullName
                phone
                addressLine1
                addressLine2
                city
                state
                country
                pincode
            }
            payment {
                gateway
                status
                amount
                currency
                transactionId
            }
            shipment {
                _id
                shipmentStatus
                courierName
                trackingNumber
                createdAt
                trackingHistory {
                    status
                    remark
                    timestamp
                    location
                }
            }
        }
    }
`;

export const GET_SHIPMENT_TRACKING = gql`
    query ShipmentTracking($orderId: ID!, $orderItemId: ID!) {
        shipmentTracking(orderId: $orderId, orderItemId: $orderItemId) {
            orderId
            orderItemId
            status
            trackingNumber
            courierName
            estimatedDelivery
            shipmentHistory {
                status
                timestamp
                location
            }
        }
    }
`;

export const GET_RETURNS = gql`
    query Returns {
        returns {
            _id
            sellerOrderId
            shipmentId
            reason
            description
            status
            statusColor
            createdAt
            updatedAt
            shipment {
                _id
                shipmentStatus
                courierName
                trackingNumber
            }
            products {
                _id
                title
                images
                discountPrice
            }
            events {
                status
                date
                remark
            }
        }
    }
`;
