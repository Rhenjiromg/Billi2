import axios from "axios";
import * as SecureStore from "expo-secure-store";
import {
  GetAllReceiptsResponse,
  Misc,
  ReceiptItem,
  ReceiptParseResponse,
} from "../../shared/ReceiptTypes";
import {
  PerPersonResponse,
  PersonBreakdown,
} from "../../shared/BreakdownTypes";
import { getAccessToken, api, getUserId } from "../backendValue";

export type NewReceiptProps = {
  userid: string;
  receipt: any;
};

function isWebFile(x: any): x is File {
  return typeof File !== "undefined" && x instanceof File;
}

export async function newReceipt({ userid, receipt }: NewReceiptProps) {
  const form = new FormData();
  form.append("userid", userid);

  if (isWebFile(receipt)) {
    form.append("image", receipt, (receipt as any).name || "upload.jpg");
  } else {
    const { uri, name, type } = receipt;
    form.append("image", { uri, name, type } as any);
  }
  const token = await getAccessToken();
  console.log(token);
  const res = await api.post("/receipt/new-receipt", form, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 200) {
    return res.data as ReceiptParseResponse;
  }
  throw new Error(`Upload failed with status ${res.status}`);
}

export async function getReceipts(userid: string, page: number) {
  try {
    const list = await api.get(`/receipts/getallreceipts`, {
      params: {
        page: page,
        userid: userid,
      },
    });
    if (list.status === 200) {
      return list.data;
    }
  } catch (error) {}
}

export async function assignReceipt(receipt: ReceiptItem[], receiptid: string) {
  try {
    const token = await getAccessToken();
    const userid = await getUserId();
    const payload = {
      receipt: receipt,
      userid: userid,
      receiptid: receiptid,
    };
    const resp = await api.post("/receipt/assign-receipt", payload, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });

    if (resp.status === 200) {
      return { status: "ok" };
    }
  } catch (error) {
    console.error(error);
    return { status: "not ok" };
  }
}

export async function getMyReceipt(
  signal?: AbortSignal
): Promise<GetAllReceiptsResponse> {
  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated");

  const userid = await getUserId();

  const { data } = await api.get<GetAllReceiptsResponse>(
    "/receipt/getallreceipts",
    {
      params: { userid },
      headers: { Authorization: `Bearer ${token}` },
      signal,
    }
  );

  return data;
}

export async function commitAssign(
  receiptid: string,
  items: ReceiptItem[],
  signal?: AbortSignal
): Promise<void> {
  const userid = getUserId();
  if (!receiptid?.trim()) throw new Error("receiptid is required");
  if (!Array.isArray(items)) throw new Error("items must be an array");

  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated");

  await api.post(
    "/receipt/assign-receipt",
    {
      userid,
      receiptid,
      receipt: { items },
    },
    {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    }
  );
}

export async function getPerPerson(
  receiptid: string,
  signal?: AbortSignal
): Promise<PerPersonResponse> {
  if (!receiptid?.trim()) throw new Error("receiptid is required");

  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated");

  const { data } = await api.post<PerPersonResponse>(
    "/receipt/get-per-person",
    { receiptid },
    {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    }
  );

  return data;
}

export interface GetReceiptByIdResponse {
  id: string;
  result: {
    items: ReceiptItem[];
    subtotal: number;
    miscellaneous: Misc[];
    tax: number;
    tip: number;
    total: number;
    store: string;
    date: string;
    classification: string;
  };
  perperson: PersonBreakdown;
}
export async function getReceiptById(
  receiptid: string,
  signal?: AbortSignal
): Promise<GetReceiptByIdResponse> {
  if (!receiptid?.trim()) throw new Error("receiptid is required");

  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated");

  const { data } = await api.get<GetReceiptByIdResponse>("/receipt/getbyid", {
    params: { id: receiptid },
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!data?.id || typeof data?.result !== "object") {
    throw new Error("Malformed response from server");
  }

  return data;
}
