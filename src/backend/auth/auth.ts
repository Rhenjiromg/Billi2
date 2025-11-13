import axios from "axios";
import {
  api,
  getAccessToken,
  getRefreshToken,
  persistTokens,
  setUserId,
} from "../backendValue";

interface LoginProps {
  email?: string;
  username?: string;
  password?: string;
}

export async function Login({ email, username, password }: LoginProps) {
  try {
    if (!email && !username)
      return { message: "no username and email", status: null };
    if (!password) return { message: "no password", status: null };

    const payload = email
      ? { email, password, username: "" }
      : { email: "", password, username: username! };
    const res = await api.post("/auth/login", payload);

    if (res?.status === 200) {
      const { token, refreshToken, id } = res.data ?? {};

      await setUserId(id);
      await persistTokens(token, refreshToken);

      return {
        message: "ok",
        status: 200,
        id,
        hasAccessToken: !!token,
        hasRefreshToken: !!refreshToken,
      };
    }

    return { message: "unexpected status", status: res?.status ?? null };
  } catch (err: any) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? null;
      const serverMsg = (err.response?.data as any)?.message ?? err.message;
      return { message: serverMsg, status };
    }
    return { message: "unknown error", status: null };
  }
}

type createAccountProps = {
  name: string;
  email: string;
  password: string;
  username: string;
  phoneNumber: string;
  profilePicture?: File;
  venmo?: string;
};
export async function createAccount({
  name,
  email,
  password,
  username,
  phoneNumber,
  profilePicture,
}: createAccountProps) {
  const payload = {
    name: name,
    email: email,
    password: password,
    username: username,
    phoneNumber: phoneNumber,
    profilePicture: profilePicture,
  };
  const res = await api.post("/auth/create-account", payload);
  if (res.status === 201) {
    return { status: true };
  } else if (res.status === 400 || res.status === 500) {
    return { status: false };
  }
}

export async function verifyMe() {
  try {
    const t = await api.get("/auth/protected");
    if (t.status === 403) {
      const refreshToken = await getRefreshToken();
      const resp: { token: string } = await api.post("/auth/refresh", {
        refreshToken: refreshToken,
      });

      persistTokens(resp.token);
    } else {
      return;
    }
  } catch (error) {
    console.error("did not refresh");
  }
}

export async function Logout() {
  try {
    const token = await getAccessToken();
    const refreshToken = await getRefreshToken();
    await api.post(
      "/auth/logout",
      {
        refreshToken: refreshToken,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  } catch (error) {}
}
