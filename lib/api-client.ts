// import { IVIDEO } from "@/models/Video.model";

// export type VideoFormatData = Omit<IVIDEO,"_id">

// type FetchOptions = {
//     method? : "GET" | "POST" | "PUT" | "DELETE";
//     body?: BodyInit | Record<string , any> | null; 
//     headers?: Record<string, string>
// }

// class ApiClient{
//     private async fetch<T>(
//         endpoint: string,
//         options: FetchOptions = {}
//     ) : Promise<T>{
//         const {method = "GET", body, headers={}} = options;

//         let fetchBody: BodyInit | undefined = undefined;

//         const defaultHeaders : Record<string, string> = {
//             ...headers,
//         }

//         if(body instanceof FormData){
//             fetchBody = body;
//         }else if(body && typeof body === "object"){
//             fetchBody = JSON.stringify(body);
//             defaultHeaders["Content-Type"] = "application/json";
//         }else{
//             fetchBody = body as BodyInit | undefined
//         }

//         const response = await fetch(`/api/${endpoint}`, {
//             method,
//             body:fetchBody,
//             headers: defaultHeaders
//         })

//         if(!response.ok){
//             throw new Error(await response.text());
//         }
//         return response.json();

//     }


//     async getVideos(){
//         return this.fetch("/videos");
//     }

//     async createVideo( vidoeFile: File , metadata?:Omit<IVIDEO ,"_id"> ){

//         const formData = new FormData()
//         formData.append("video" , vidoeFile)
//         if(metadata){
//             Object.entries(metadata).forEach(([key , value])=> formData.append(key , value as any ))
//         }


//         return this.fetch(
//             "/vidoes",
//             {
//                 method: "POST",
//                 body: formData
//             }
//         )
//     }
// }

// export const apiClient = new ApiClient();








import { IVIDEO } from "@/models/Video.model";

export type VideoFormatData = Omit<IVIDEO, "_id">

type FetchOptions = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: BodyInit | Record<string, unknown> | null;
    headers?: Record<string, string>
}

class ApiClient {
    private async fetch<T>(
        endpoint: string,
        options: FetchOptions = {}
    ): Promise<T> {
        const { method = "GET", body, headers = {} } = options;

        let fetchBody: BodyInit | undefined;
        const defaultHeaders: Record<string, string> = { ...headers };

        if (body instanceof FormData) {
            fetchBody = body;
        } else if (body && typeof body === "object") {
            fetchBody = JSON.stringify(body);
            defaultHeaders["Content-Type"] = "application/json";
        } else {
            fetchBody = body as BodyInit | undefined;
        }

        const response = await fetch(`/api/${endpoint}`, {
            method,
            body: fetchBody,
            headers: defaultHeaders,
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        return response.json();
    }


    async getVideos() {
        return this.fetch("/videos");
    }

    async createVideo(vidoeFile: File, metadata?: Omit<IVIDEO, "_id">) {

        const formData = new FormData()
        formData.append("video", vidoeFile)
        if (metadata) {
            Object.entries(metadata).forEach(([key, value]) => {
                if (value instanceof File || value instanceof Blob) {
                    formData.append(key, value);
                } else {
                    formData.append(key, String(value)); // convert everything else to string
                }
            });
        }


        return this.fetch(
            "/vidoes",
            {
                method: "POST",
                body: formData
            }
        )
    }
}

export const apiClient = new ApiClient();
