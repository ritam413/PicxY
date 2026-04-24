import { Asset } from "../types/Asset.types";

const URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function fetchAssets(): Promise<Asset[]> {
    const res = await fetch(`${URL}/api/image/Images`,{
        method: 'GET', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    })
    if(!res.ok) throw new Error("Failed to fetch assets");

    return res.json();
}

export async function fetchAssetById(id:string):Promise<Asset>{
    const res = await fetch(`${URL}/api/image/Image/${id}`,{
        method: 'GET', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    })
    if(!res.ok) throw new Error("Failed to fetch asset BY Id: " + res.status);
    
    return res.json()
}


export async function deleteAsset(id:string):Promise<{message:string}>{
    const res = await fetch(`${URL}/api/image/Image/${id}`,{
        method: 'DELETE',credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    })
    if(!res.ok) throw new Error("Failed to delete asset BY id " + res.status);
    
    return res.json()
}

export async function updateAssetVisibility(id:string):Promise<{message:string}>{
    const res = await fetch(`${URL}/api/dashboard/updateImageVisiblity`,{
        method: 'PATCH', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body:JSON.stringify({ _id: id }),
    })

    const data = await res.json()
    if(!res.ok) throw new Error("Failed to update asset visibility " + res.status);
    
    return data
}