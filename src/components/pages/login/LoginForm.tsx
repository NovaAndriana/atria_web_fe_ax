"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { valibotResolver } from "@hookform/resolvers/valibot";
import * as v from "valibot";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Loader2, ShieldCheck } from "lucide-react";
import { PrivacyModal } from "./PrivacyModal";
import { useGuestInfo } from "@/lib/api/user/user-hooks";
import { createCookie } from "@/lib/auth/actions";
import { useStoreStore } from "@/stores/store";
import StoreSelector from "@/components/features/StoreSelector";
import { useTranslations } from "next-intl";
import ky from "ky";

type Step = "credentials" | "otp";

const createFormSchema = (isLogin: boolean, tl: any) =>
  v.pipe(
    v.object({
      fullName: v.optional(v.string()),
      emailOrPhone: v.pipe(
        v.string(),
        v.minLength(1, tl("Pages.login.mustFillEmailPhone")),
        v.custom((input) => {
          if (typeof input === "string") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            const phoneRegex = /^[0-9]{8,15}$/;

            const isValidEmail = emailRegex.test(input);
            const isValidPhone = phoneRegex.test(input.replace(/[\s-]/g, ""));

            if (!isValidEmail && !isValidPhone) {
              return false;
            }

            return true;
          } else return false;
        }, tl("Pages.login.correctEmailPhone"))
      ),
    }),
    v.forward(
      v.partialCheck(
        [["fullName"]],
        (input) => (isLogin ? true : (input.fullName?.length ?? 0) > 0),
        tl("Pages.login.mustFillFullname")
      ),
      ["fullName"]
    )
  );

type FormData = v.InferInput<ReturnType<typeof createFormSchema>>;

export default function AuthForm() {
  const tl = useTranslations();
  const router = useRouter();
  const { data: guestInfo } = useGuestInfo();
  const { selectedStore } = useStoreStore();

  const [step, setStep] = useState<Step>("credentials");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  const [persistedData, setPersistedData] = useState<FormData | null>(null);
  const [otp, setOtp] = useState("");
  const [otpUuid, setOtpUuid] = useState("");

  const formSchema = useMemo(
    () => createFormSchema(isLogin, tl),
    [isLogin, tl]
  );

  const form = useForm<FormData>({
    resolver: valibotResolver(formSchema),
    defaultValues: {
      fullName: "",
      emailOrPhone: "",
    },
    mode: "onTouched",
  });

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    form.reset();
    form.clearErrors();
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      if (!selectedStore.no) {
        return toast.error("Please select the store");
      }
      await createCookie("guest-id-oauth", guestInfo?.mug_id);
      await createCookie("store-no-oauth", selectedStore.no);
      await signIn(
        "google",
        { callbackUrl: "/" },
        {
          guestId: guestInfo?.mug_id,
        }
      );
    } catch {
      toast.error("Failed to login with Google");
    }
  };

  // --- FUNGSI UTAMA YANG TELAH DIPERBAIKI ---
  const handleCredentialSubmit = async (data: FormData) => {
    if (!isLogin && !selectedStore.no) {
      toast.error(tl("Pages.login.chooseStoreFirst"));
      return;
    }
    setIsLoading(true);

    const toastId = toast.loading("Memverifikasi...");

    try {
      const checkData = (await atriaApiClient.web.public
        .post("auth/check-user-availability", {
          json: {
            authType: isLogin ? "login" : "sign-up",
            emailOrPhone: data.emailOrPhone.includes("@") ? "email" : "phone",
            value: data.emailOrPhone,
            fullName: data.fullName,
          },
        })
        .json()) as any;

      const userFound = checkData.data.isUserFound;

      if (isLogin) {
        if (!userFound) {
          throw new Error(tl("Pages.login.userNotExist"));
        }
      } else {
        if (userFound) {
          setIsLogin(true);
          throw new Error(tl("Pages.login.userAlreadyExist"));
        }
      }

      toast.success("Kode OTP telah dikirim.", { id: toastId });
      setPersistedData(data);
      setOtpUuid(checkData.data.otp);
      setStep("otp");
      setIsLoading(false);
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Terjadi kesalahan.";
      form.setError("root", { type: "manual", message });
      toast.dismiss(toastId);
      setIsLoading(false);
    }
  };

  const handleLogin = async (data: FormData) => {
    const toastId = toast.loading("Sedang masuk...");
    try {
      const result = await signIn("credentials", {
        redirect: false,
        authType: "Login",
        emailOrPhone: data.emailOrPhone.includes("@") ? "email" : "phone",
        value: data.emailOrPhone,
        guestId: guestInfo?.mug_id,
        storeNo: selectedStore.no,
      });

      if (!result.ok && result?.error) throw new Error(result.error);

      toast.success("Login berhasil!", { id: toastId });
      router.push("/");
      router.refresh();
    } catch (err: any) {
      form.setError("root", { type: "manual", message: err.message });
      toast.error(err.message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6 || !persistedData) return;
    setIsLoading(true);
    const toastId = toast.loading("Memverifikasi kode...");

    try {
      const isEmail = persistedData.emailOrPhone.includes("@");

      const endpoint = isEmail ? "auth/verify-otp-email" : "auth/verify-otp";
      const payload = isEmail
        ? { otp, email: persistedData.emailOrPhone }
        : { otp, otpUuid };

      await atriaApiClient.web.public.post(endpoint, { json: payload });
      toast.dismiss(toastId);

      if (isLogin) {
        await handleLogin(persistedData);
      } else {
        setIsPrivacyModalOpen(true);
      }
    } catch (err: any) {
      setOtp("");
      setOtpUuid("");
      const message = err.response?.data?.message || "Kode OTP tidak valid.";
      toast.error(message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalRegister = async () => {
    if (!selectedStore.no) {
      toast.error(tl("Pages.login.chooseStoreFirst"));
      return;
    }
    if (!persistedData) return;
    setIsPrivacyModalOpen(false);
    setIsLoading(true);
    const toastId = toast.loading("Menyelesaikan pendaftaran...");

    try {
      const result = await signIn("credentials", {
        redirect: false,
        authType: "Register",
        fullName: persistedData.fullName,
        emailOrPhone: persistedData.emailOrPhone.includes("@")
          ? "email"
          : "phone",
        value: persistedData.emailOrPhone,
        guestId: guestInfo?.mug_id,
        storeNo: selectedStore.no,
      });

      if (!result.ok && result?.error) throw new Error(result.error);

      toast.success("Pendaftaran berhasil! Silahkan login terlebih dahulu", {
        id: toastId,
      });
      setStep("credentials");
      setIsLogin(true);
    } catch (err: any) {
      if (err.message.includes("CredentialsSignin")) {
        toast.error("Terjadi kesalahan saat pendaftaran, mohon coba lagi", {
          id: toastId,
        });
      } else {
        toast.error(err.message, { id: toastId });
      }
    } finally {
      setIsLoading(false);
      setOtp("");
    }
  };

  return (
    <>
      <div>
        {step === "otp" ? (
          <div className="p-7">
            <h2 className="text-xl font-semibold text-center mb-2 flex items-center justify-center gap-2">
              <ShieldCheck size={28} /> {tl("Pages.login.verifyAccount")}
            </h2>
            <p className="text-center text-gray-500 mb-6 break-words text-sm">
              {tl("Pages.login.enterOtp")}{" "}
              <span className="font-medium text-gray-800">
                {persistedData?.emailOrPhone}
              </span>
            </p>
            <form onSubmit={handleVerifyOtp}>
              <div className="flex justify-center mb-6">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup>
                    {[...Array(6)].map((_, i) => (
                      <InputOTPSlot key={i} index={i} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button
                type="submit"
                disabled={isLoading || otp.length < 6}
                className="w-full"
                variant={"default_2"}
                size="lg"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Verifikasi & Lanjutkan
              </Button>
            </form>
            <button
              onClick={() => setStep("credentials")}
              disabled={isLoading}
              className="text-sm text-gray-500 hover:underline mt-4 block mx-auto"
            >
              ← Kembali
            </button>
          </div>
        ) : (
          <div className="p-7">
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded mb-4 text-sm">
                  {form.formState.errors.root.message}
                </div>
              )}

              <Button
                onClick={handleGoogleSignIn}
                disabled={isLoading || isGoogleLoading}
                variant="default_black"
                className="w-full h-auto py-3 px-4 flex items-center justify-center gap-3"
              >
                {isGoogleLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span className="text-gray-50 font-medium">
                      {tl("Pages.login.googleLabel")}
                    </span>
                  </>
                )}
              </Button>
              {isLogin ? (
                <div className="w-full mt-4">
                  <FormItem>
                    <FormLabel>{tl("Pages.login.chooseStore")}</FormLabel>
                    <StoreSelector
                      className="border border-black/10 h-12 rounded-sm"
                      showLabel={false}
                    />
                  </FormItem>
                </div>
              ) : null}

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t"></span>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">
                    {tl("Pages.login.or")}
                  </span>
                </div>
              </div>

              <form
                onSubmit={form.handleSubmit(handleCredentialSubmit)}
                className="space-y-4"
              >
                {!isLogin && (
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{tl("Pages.login.fullName")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={tl("Pages.login.fullNamePlaceholder")}
                            className="h-11 text-sm md:text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="emailOrPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tl("Pages.login.emailOrPhone")}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="ex. angga@email.com"
                          className="h-11 text-sm md:text-base"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* No need form hook since store select is global, useStoreStore() */}
                {!isLogin && (
                  <div className="w-full">
                    <FormItem>
                      <FormLabel>{tl("Pages.login.chooseStore")}</FormLabel>
                      <StoreSelector
                        className="border border-black/10 h-12 rounded-sm"
                        showLabel={false}
                      />
                    </FormItem>
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  variant="default_2"
                  className="w-full !mt-6"
                  size="lg"
                >
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLogin
                    ? tl("Pages.login.login")
                    : tl("Pages.login.continue")}
                </Button>
              </form>
              <div className="text-center mt-2">
                <Button
                  onClick={toggleAuthMode}
                  disabled={isLoading || isGoogleLoading}
                  variant="link"
                  className="text-sm font-medium text-sunshine-700 hover:underline"
                >
                  {isLogin
                    ? tl("Pages.login.notHaveAccount")
                    : tl("Pages.login.alreadyHaveAccount")}
                </Button>
              </div>
            </Form>
          </div>
        )}
      </div>

      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        onAgree={handleFinalRegister}
      />
    </>
  );
}
