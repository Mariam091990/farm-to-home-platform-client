import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins";
import { auth } from "./auth";

// import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";



export const authClient = createAuthClient({
   
    // baseURL: "http://localhost:3000",
      baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,

 plugins: [

        inferAdditionalFields<typeof auth>(),
        // jwtClient(),


    ],


});

export const { signIn, signUp, useSession } = authClient;