export type TNaviCategory = {
  mc_name: string;
  mc_key_name: string;
  mc_navi_name: string;
  mst_category_children: {
    mcc_name: string;
    mcc_key_name: string;
    mcc_navi_name: string;
  }[];
};

export type TCategory = {
  mc_uuid: string;
  mc_name: string;
  mc_navi_name: string;
  mc_navi_id: string;
  mc_key_name: string;
  mc_image_url: string;
};


export type TNaviCategoriesResponse = TNaviCategory[];
export type TCategoriesResponse = TCategory[];
