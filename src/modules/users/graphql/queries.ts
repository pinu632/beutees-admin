import { gql } from "@apollo/client";

export const GET_CUSTOMERS = gql`
    query Users {
        users(role: "customer") {
            _id
            name
            email
            role
            isEmailVerified
        }
    }
`;
