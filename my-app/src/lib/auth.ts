
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.DATABASE_URL as string);
const db = client.db(process.env.DB_NAME as string);

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,

    database: mongodbAdapter(db, {
        client,
    }),

    user: {
        additionalFields: {
            role: {
                type: "string",
                required: true,
                defaultValue: "user",
                input: false,
            },

            phone: {
                type: "string",
                required: false,
                input: true,
            },

            district: {
                type: "string",
                required: false,
                input: true,
            },

            address: {
                type: "string",
                required: false,
                input: true,
            },

            farmName: {
                type: "string",
                required: false,
                input: true,
            },

            isVerified: {
                type: "boolean",
                required: true,
                defaultValue: false,
                input: false,
            },
        },
    },

    emailAndPassword: {
        enabled: true,
    },

    socialProviders: {
         google: {


            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,

        },
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        },
    },

    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ["google","github"],
        },
    },
});
