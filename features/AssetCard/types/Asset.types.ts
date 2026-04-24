export interface Asset {
  _id: string;
  type: "image" | "video" | "design";
  url: string;
  originalUrl?: string;
  isPublic: boolean;
  title?: string;
  createdAt?: string;
}

export interface AssetCardProps {
  asset: Asset;
  isCommunity?: boolean;
  onDeleteSuccess?: (id: string) => void;
  onVisibilityUpdate?: (id: string, isPublic: boolean) => void;
}

export interface UseAssetActionsOptions{
  asset:Asset;
  onDeleteSuccess?:(id:string)=>void;
  onVisibilityUpdate?:(id:string,isPublic:boolean)=>void;
}

export interface useAssetActionsReturn{
  isPublic:boolean;
  mediaUrl:string;
  handleDownloadMedia:()=>void;
  handleUpdateVisiblity:(e:React.ChangeEvent<HTMLSelectElement>)=>Promise<void>;
  handleDelete?:()=>void | undefined;
}