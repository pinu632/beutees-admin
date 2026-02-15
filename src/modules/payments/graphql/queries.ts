import { gql } from '@apollo/client';

export const GET_ALL_PAYMENT_LOGS = gql`
    query AllPaymentLogs($status: String, $search: String, $page: Int, $limit: Int) {
        allPaymentLogs(status: $status, search: $search, page: $page, limit: $limit) {
            totalPages
            currentPage
            totalUtils
            data {
                _id
                orderId
                amount
                currency
                status
                gateway
                transactionId
                createdAt
                user {
                    name
                    email
                }
            }
            status
        }
    }
`;

export const GET_PAYMENT_DETAILS = gql`
    query Payment($id: ID!) {
        payment(id: $id) {
            _id
            orderId
            amount
            currency
            status
            gateway
            transactionId
            user {
                name
                email
            }
            createdAt
            transactions {
                transactionId
                amount
                method
                status
                collectedAt
                orderItemId
                sellerOrderId
            }
            order {
                _id
                userId
                totalAmount
                status
                paymentStatus
                createdAt
                orderItems {
                    productId
                    _id
                    price
                    quantity
                    status
                    product {
                        title
                        description
                        brandId {
                            name
                            logo
                        }
                        images
                    }
                }
            }
        }
    }
`;
