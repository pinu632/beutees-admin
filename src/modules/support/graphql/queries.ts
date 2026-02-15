import { gql } from "@apollo/client";

export const GET_ALL_TICKETS = gql`
    query AllTickets($status: String, $priority: String, $assignedAgentId: ID) {
        allTickets(status: $status, priority: $priority, assignedAgentId: $assignedAgentId) {
            _id
            ticketId
            userId
            sellerOrderId
            orderItemId
            sellerId
            subject
            description
            type
            status
            priority
            source
            tags
            category
            subCategory
            createdAt
            updatedAt
            user {
                name
                email
            }
            orderItem {
                titleSnapshot
                price
                quantity
                status
                shipmentId
                sellerOrderId
                imageSnapshot
                itemTotal
                refundAmount
                createdAt
                updatedAt
                product {
                    brandId {
                        name
                    }
                    images
                }
            }
        }
    }
`;

export const GET_TICKET_DETAILS = gql`
    query Ticket($id: ID!) {
        ticket(id: $id) {
            _id
            ticketId
            userId
            sellerOrderId
            orderItemId
            sellerId
            subject
            description
            type
            status
            priority
            source
            tags
            category
            subCategory
            createdAt
            updatedAt
            user {
                name
                email
            }
            sellerOrder {
                _id
                parentOrderId
                sellerId
                userId
                status
                createdAt
                updatedAt
            }
            orderItem {
                _id
                productId
                parentOrderId
                titleSnapshot
                price
                quantity
                status
                shipmentId
                sellerOrderId
                imageSnapshot
                itemTotal
                refundAmount
                createdAt
                updatedAt
                product {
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
                    brandId {
                        name
                    }
                    seller {
                        storeName
                        ownerName
                    }
                }
            }
        }
    }
`;

export const GET_TICKET_MESSAGES = gql`
    query TicketMessages($ticketId: ID!) {
        ticketMessages(ticketId: $ticketId) {
            _id
            ticketId
            senderType
            senderId
            message
            attachments
            isInternal
            createdAt
            updatedAt
        }
    }
`;
