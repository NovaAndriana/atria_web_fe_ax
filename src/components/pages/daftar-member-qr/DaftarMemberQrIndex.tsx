"use client";

import { useForm, useWatch } from "react-hook-form";
import React from "react";
import {
  object,
  string,
  minLength,
  maxLength,
  email,
  regex,
  pipe,
  type InferOutput,
  nonOptional,
  date,
  number,
} from "valibot";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input as ShadInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Check, ChevronsUpDown } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  useProvinces,
  useCitiesByProvince,
  useSuburbsByCity,
  useAreasBySuburb,
} from "@/lib/api/location/location-hooks";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useStoreListAPIAtria } from "@/lib/api/store/store-hooks";
import { useMutation } from "@tanstack/react-query";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { useRouter } from "next/navigation";
import { HTTPError } from "ky";
import { UserPlus, ArrowRight } from "lucide-react";

const getMembershipFormSchemaQR = (t: ReturnType<typeof useTranslations>) =>
  object({
    storeNo: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.storeRequired"))
    ),
    marketplaceID: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.marketplaceRequired"))
    ),
    invoiceNo: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.invoiceNoRequired")),
      maxLength(100, t("Pages.membershipRegister.validation.invoiceNoMaxLength"))
    ),
    fullName: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.fullNameRequired")),
      maxLength(100, t("Pages.membershipRegister.validation.fullNameMaxLength"))
    ),
    email: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.emailRequired")),
      email(t("Pages.membershipRegister.validation.emailInvalid"))
    ),
    phoneNumber: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.phoneRequired")),
      regex(
        /^[0-9]{10,14}$/,
        t("Pages.membershipRegister.validation.phoneInvalid")
      )
    ),
    nik: pipe(
      string(),
      minLength(16, t("Pages.membershipRegister.validation.nikRequired")),
      maxLength(16, t("Pages.membershipRegister.validation.nikRequired")),
      regex(/^[0-9]{16}$/, t("Pages.membershipRegister.validation.nikInvalid"))
    ),
    occupation: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.occupationRequired")),
      maxLength(
        50,
        t("Pages.membershipRegister.validation.occupationMaxLength")
      )
    ),
    gender: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.genderRequired"))
    ),
    religion: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.religionRequired"))
    ),
    birthPlace: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.birthPlaceRequired")),
      maxLength(
        50,
        t("Pages.membershipRegister.validation.birthPlaceMaxLength")
      )
    ),
    birthDate: nonOptional(
      date(),
      t("Pages.membershipRegister.validation.birthDateRequired")
    ),
    address: pipe(
      string(),
      minLength(1, t("Pages.membershipRegister.validation.addressRequired")),
      maxLength(200, t("Pages.membershipRegister.validation.addressMaxLength"))
    ),
    province: object({
      id: number(),
      name: pipe(
        string(),
        minLength(1, t("Pages.membershipRegister.validation.provinceRequired"))
      ),
    }),
    city: object({
      id: number(),
      name: pipe(
        string(),
        minLength(1, t("Pages.membershipRegister.validation.cityRequired"))
      ),
    }),
    kecamatan: object({
      id: number(),
      name: pipe(
        string(),
        minLength(1, t("Pages.membershipRegister.validation.districtRequired"))
      ),
    }),
    kelurahan: object({
      id: number(),
      name: pipe(
        string(),
        minLength(1, t("Pages.membershipRegister.validation.villageRequired"))
      ),
    }),
    postalCode: pipe(
      string(),
      minLength(5, t("Pages.membershipRegister.validation.postalCodeRequired")),
      maxLength(5, t("Pages.membershipRegister.validation.postalCodeRequired")),
      regex(
        /^[0-9]{5}$/,
        t("Pages.membershipRegister.validation.postalCodeInvalid")
      )
    ),
  });

type MembershipFormValuesQR = InferOutput<
  ReturnType<typeof getMembershipFormSchemaQR>
>;

interface LocationSelectorProps {
  value?: { id: number; name: string };
  onChange: (value: { id: number; name: string }) => void;
  placeholder: string;
  options: { id: number; name: string }[];
  disabled?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  value,
  onChange,
  placeholder,
  options,
  disabled = false,
}) => {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value?.name
            ? options.find((option) => option.name === value.name)?.name
            : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
      >
        <Command>
          <CommandInput
            placeholder={t("Navbar.storePicker.searchPlaceholder")}
          />
          <CommandList>
            <CommandEmpty>No location found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.name}
                  onSelect={(currentValue) => {
                    const selectedOption = options.find(
                      (opt) =>
                        opt.name.toLowerCase() === currentValue.toLowerCase()
                    );
                    if (selectedOption) {
                      onChange(selectedOption);
                    }
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value?.name === option.name ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default function MembershipRegisterIndex() {
  const t = useTranslations();

  // const { data: storeList } = useStoreList();
  const { data: storeListApiAtria } = useStoreListAPIAtria();
  const router = useRouter();

  const religions = [
    { value: "HINDU", label: "Hindu" },
    { value: "BUDDHIST", label: "Budha" },
    { value: "ISLAM", label: "Islam" },
    { value: "PROTESTANT", label: "Kristen" },
    { value: "CATHOLIC", label: "Katholik" },
    { value: "CONFUCIANISM", label: "Confucianism" },
  ];

  const genders = [
    { value: "Male", label: t("Pages.membershipRegister.man") },
    { value: "Female", label: t("Pages.membershipRegister.woman") },
  ];

  const membershipFormSchemaQR = getMembershipFormSchemaQR(t);

  const form = useForm<MembershipFormValuesQR>({
    resolver: valibotResolver(membershipFormSchemaQR),
    defaultValues: {
      invoiceNo: "",
      fullName: "",
      email: "",
      phoneNumber: "",
      nik: "",
      occupation: "",
      gender: "",
      religion: "",
      birthPlace: "",
      birthDate: undefined,
      address: "",
      province: { id: 0, name: "" },
      city: { id: 0, name: "" },
      kecamatan: { id: 0, name: "" },
      kelurahan: { id: 0, name: "" },
      postalCode: "",
      storeNo: "",
      marketplaceID: "",
    },
  });

  const [isBirthDateOpen, setIsBirthDateOpen] = React.useState(false);

  const watchedProvince = useWatch({
    control: form.control,
    name: "province",
  });
  const watchedCity = useWatch({ control: form.control, name: "city" });
  const watchedSuburbs = useWatch({ control: form.control, name: "kecamatan" });

  const { data: provinces } = useProvinces();

  const { data: cities } = useCitiesByProvince(
    watchedProvince?.id === 0 ? null : watchedProvince?.id.toString()
  );
  const { data: suburbs } = useSuburbsByCity(
    watchedCity?.id === 0 ? null : watchedCity?.id.toString()
  );

  const { data: areas } = useAreasBySuburb(
    watchedSuburbs?.id === 0 ? null : watchedSuburbs?.id.toString()
  );

  type RegisterResponse = {
    success: boolean;
    message: string;
    data?: any;
  };

  const { mutateAsync: registerMember, isPending } = useMutation({
    mutationFn: async (data: MembershipFormValuesQR) => {
      try {
        const res = await atriaApiClient.web.post("user/membership/register-qr", {
          json: data,
          throwHttpErrors: false,
        });

        const result = (await res.json()) as RegisterResponse;

        if (!result.success) {
          throw new Error(result.message || "Registration failed");
        }

        return result;

      } catch (err: any) {
        if (err instanceof Error) throw err;
        throw new Error("Registration failed");
      }
    },

    onSuccess: () => {
      router.refresh();

      // redirect setelah toast sukses muncul
      setTimeout(() => {
        router.push("/login");
      }, 800);

      window.scrollTo(0, 0);
    },

    onError: () => {},
  });

  async function onSubmit(values: MembershipFormValuesQR) {
    const submissionData = {
      ...values,
      province: {
        id: values.province.id,
        name: values.province.name,
      },
      city: {
        id: values.city.id,
        name: values.city.name,
      },
      kecamatan: {
        id: values.kecamatan.id,
        name: values.kecamatan.name,
      },
      kelurahan: {
        id: values.kelurahan.id,
        name: values.kelurahan.name,
      },
      birthDate: values.birthDate,
    };

    toast.promise(registerMember(submissionData), {
      loading: t("Pages.membershipRegister.submitting"),
      success: "Registration successful!",
      error: (err) => err.message,
    });

  }


  // console.log("API STORES:", storeListApiAtria);

  const normalize = (str: string) => str.trim().toLowerCase();

  const uniqueStores =
  storeListApiAtria?.filter(
    (store, index, self) =>
      index ===
      self.findIndex((s) => normalize(s.No) === normalize(store.No))
  ) || [];

  return (
         <div>
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-10 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <UserPlus className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              {t("Pages.membershipRegister.title")}
            </h1>
            <p className="mt-3 text-lg text-gray-300">
              {t("Pages.membershipRegister.description")}
            </p>
          </div>

          <div className="p-4 md:p-8">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-12"
              >
                <div>
                  <h2 className="mb-6 border-b pb-4 text-2xl font-semibold">
                    {t("Pages.membershipRegister.personalInfo")}
                  </h2>
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="storeNo"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>
                            {t("Pages.membershipRegister.storeLocation")}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-sunshine w-full md:w-64">
                                <SelectValue
                                  placeholder={t(
                                    "Pages.membershipRegister.selectStore"
                                  )}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {uniqueStores.map((store, index) => (
                                <SelectItem key={`store-${index}`} value={store.No.trim()}>
                                  {store.Name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="marketplaceID"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.marketplaceLocation")}
                          </FormLabel>

                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-sunshine w-full md:w-64">
                                <SelectValue
                                  placeholder={t("Pages.membershipRegister.selectMarketplace")}
                                />
                              </SelectTrigger>
                            </FormControl>

                            <SelectContent>
                              <SelectItem value="tokopedia">Tokopedia</SelectItem>
                              <SelectItem value="shopee">Shopee</SelectItem>
                              <SelectItem value="lazada">Lazada</SelectItem>
                            </SelectContent>
                          </Select>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="invoiceNo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.invoiceNo")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.invoiceNoPlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.fullName")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.fullNamePlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.email")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.emailPlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.whatsappNumber")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.whatsappNumberPlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="nik"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.idCardNumber")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.idCardNumberPlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="occupation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.occupation")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.occupationPlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.gender")}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-sunshine">
                                <SelectValue
                                  placeholder={t(
                                    "Pages.membershipRegister.selectGender"
                                  )}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {genders.map((gender) => (
                                <SelectItem
                                  key={gender.value}
                                  value={gender.value}
                                >
                                  {gender.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="religion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.religion")}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-sunshine">
                                <SelectValue
                                  placeholder={t(
                                    "Pages.membershipRegister.selectReligion"
                                  )}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {religions.map((religion) => (
                                <SelectItem
                                  key={religion.value}
                                  value={religion.value}
                                >
                                  {religion.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div>
                  <h2 className="mb-6 border-b pb-4 text-2xl font-semibold">
                    {t("Pages.membershipRegister.birthInfo")}
                  </h2>
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="birthPlace"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.birthPlace")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.birthPlacePlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="birthDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            {t("Pages.membershipRegister.birthDate")}
                          </FormLabel>
                          <Popover
                            open={isBirthDateOpen}
                            onOpenChange={setIsBirthDateOpen}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full pl-3 text-left font-normal focus:ring-2 focus:ring-sunshine",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    format(field.value, "PPP")
                                  ) : (
                                    <span>
                                      {t("Pages.membershipRegister.pickDate")}
                                    </span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <Calendar
                                mode="single"
                                captionLayout="dropdown"
                                selected={
                                  field.value
                                    ? new Date(field.value)
                                    : undefined
                                }
                                onSelect={(date) => {
                                  if (date) {
                                    field.onChange(date);
                                  }
                                  setIsBirthDateOpen(false);
                                }}
                                onMonthChange={(date) => {
                                  if (date) {
                                    field.onChange(date);
                                  }
                                }}
                                month={
                                  field.value
                                    ? new Date(field.value)
                                    : new Date()
                                }
                                disabled={(date) =>
                                  date > new Date() ||
                                  date < new Date("1900-01-01")
                                }
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div>
                  <h2 className="mb-6 border-b pb-4 text-2xl font-semibold">
                    {t("Pages.membershipRegister.addressInfo")}
                  </h2>
                  <div className="mt-8 grid grid-cols-1 gap-6">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.fullAddress")}
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t(
                                "Pages.membershipRegister.fullAddressPlaceholder"
                              )}
                              className="resize-none focus:ring-2 focus:ring-sunshine"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="province"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            {t("Pages.membershipRegister.province")}
                          </FormLabel>
                          <LocationSelector
                            placeholder={t(
                              "Pages.membershipRegister.selectProvince"
                            )}
                            options={provinces || []}
                            value={field.value}
                            onChange={(province) => {
                              field.onChange(province);
                              form.setValue("city", { id: 0, name: "" });
                              form.setValue("kecamatan", { id: 0, name: "" });
                            }}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            {t("Pages.membershipRegister.city")}
                          </FormLabel>
                          <LocationSelector
                            placeholder={t(
                              "Pages.membershipRegister.selectCity"
                            )}
                            options={cities || []}
                            value={field.value}
                            onChange={(city) => {
                              field.onChange(city);
                              form.setValue("kecamatan", { id: 0, name: "" });
                            }}
                            disabled={!watchedProvince?.id}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="kecamatan"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            {t("Pages.membershipRegister.district")}
                          </FormLabel>
                          <LocationSelector
                            placeholder={t(
                              "Pages.membershipRegister.selectDistrict"
                            )}
                            options={suburbs || []}
                            value={field.value}
                            onChange={field.onChange}
                            disabled={!watchedCity?.id}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="kelurahan"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            {t("Pages.membershipRegister.village")}
                          </FormLabel>
                          <LocationSelector
                            placeholder={t(
                              "Pages.membershipRegister.selectVillage"
                            )}
                            options={areas || []}
                            value={field.value}
                            onChange={field.onChange}
                            disabled={!watchedSuburbs?.id}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t("Pages.membershipRegister.postalCode")}
                          </FormLabel>
                          <FormControl>
                            <ShadInput
                              placeholder={t(
                                "Pages.membershipRegister.postalCodePlaceholder"
                              )}
                              {...field}
                              className="focus:ring-2 focus:ring-sunshine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="default_black"
                  className="group h-14 w-full text-lg rounded-full"
                  disabled={isPending}
                >
                  <div className="flex items-center justify-center gap-2">
                    {isPending ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <UserPlus className="h-5 w-5" />
                    )}
                    <span className="font-semibold">
                      {isPending
                        ? t("Pages.membershipRegister.submitting")
                        : t("Pages.membershipRegister.submit")}
                    </span>
                    {!isPending && (
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    )}
                  </div>
                </Button>
              </form>
            </Form>
          </div>
         </div> 
  );
}
