"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Camera, Phone, Mail, Calendar, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useUser, useUpdateUser } from "@/lib/api/user/user-hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { UpdateUserWithFilePayload } from "@/lib/api/user/user-schema";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar as ShadcnCalendar } from "@/components/ui/calendar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { HTTPError } from "ky";

export default function UserSettingsIndex() {
  const t = useTranslations();
  const { data: session, status } = useSession();
  const {
    data: userData,
    isLoading: isLoadingUser,
    isError: isUserError,
  } = useUser();
  const { mutate: updateUser, isPending: isUpdatingUser } = useUpdateUser();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UpdateUserWithFilePayload>>(
    {}
  );
  const [birthDate, setBirthDate] = useState<Date | undefined>();
  const [selectedProfileImage, setSelectedProfileImage] = useState<File | null>(
    null
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        birthDate: userData.birthDate,
        gender: userData.gender,
      });
      if (userData.birthDate) {
        setBirthDate(new Date(userData.birthDate));
      }
    }
  }, [userData]);

  const handleProfileImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      setSelectedProfileImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData || !userData) return;

    const payload: UpdateUserWithFilePayload = {
      ...formData,
      profileImage: selectedProfileImage || undefined,
    };

    updateUser(
      { payload, userId: userData.id },
      {
        onSuccess: () => {
          toast.success(t("Pages.accountSettings.messages.settingsSaved"));
          setIsEditing(false);
          setSelectedProfileImage(null);
          setPreviewImage(null);
        },
        onError: async (err) => {
          if (err instanceof HTTPError) {
            const errData = await err.response.json();
            if (errData.message.includes("PHONE_NO_EXIST")) {
              toast.error(
                "Nomor handphone sudah terpakai, harap menggunakan nomor lain"
              );
              return;
            }
          }
          toast.error(t("Pages.accountSettings.messages.errorSaving"));
        },
      }
    );
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedProfileImage(null);
    setPreviewImage(null);
    if (userData) {
      setFormData({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        birthDate: userData.birthDate,
        gender: userData.gender,
      });
    }
  };

  const handleInputChange = (
    field: keyof UpdateUserWithFilePayload,
    value: string | Date
  ) => {
    if (field === "birthDate" && value instanceof Date) {
      // Format date as ISO string at midnight UTC (YYYY-MM-DDTHH:mm:ss.sssZ)
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      const isoString = `${year}-${month}-${day}T00:00:00.000Z`;
      
      setFormData((prev: any) => ({
        ...prev,
        [field]: isoString,
      }));
      setBirthDate(value);
    } else {
      setFormData((prev: any) => ({ ...prev, [field]: value }));
    }
  };

  if (isLoadingUser || status === "loading") {
    return (
      <div className="space-y-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isUserError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {t("Pages.accountSettings.messages.errorSaving")}
        </AlertDescription>
      </Alert>
    );
  }

  if (!userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <p className="text-lg font-medium">Data user tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg md:text-2xl font-semibold">
          {t("Pages.accountSettings.personalInfo.title")}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {t("Pages.accountSettings.personalInfo.subtitle")}
        </p>
      </div>
      {/* Profile Settings */}
      <Card className="border-gray-200 p-6">
        <CardContent className="space-y-6 p-0">
          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <div className="flex justify-center items-center md:justify-start w-full md:w-auto">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={previewImage || userData.profilePicture || ""}
                />
                <AvatarFallback className="text-xl font-semibold bg-sunshine-100 text-sunshine-700">
                  {session?.user?.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
            {isEditing && (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleProfileImageChange}
                  accept="image/*"
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUpdatingUser}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {t("Pages.accountSettings.personalInfo.changePhoto")}
                </Button>
                <p className="text-xs text-gray-500 mt-1">
                  {t("Pages.accountSettings.personalInfo.photoRequirements")}
                </p>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm md:text-base">
                {t("Pages.accountSettings.personalInfo.fullName")}
              </Label>
              <Input
                id="name"
                value={formData.name || ""}
                className="h-11 text-sm bg-gray-50"
                onChange={(e) => handleInputChange("name", e.target.value)}
                disabled={!isEditing || isUpdatingUser}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm md:text-base">
                {t("Pages.accountSettings.personalInfo.emailAddress")}
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  disabled={!isEditing || isUpdatingUser}
                  className="pl-10 h-11 text-sm bg-gray-50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm md:text-base">
                {t("Pages.accountSettings.personalInfo.phoneNumber")}
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="phone"
                  value={formData.phone || ""}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  disabled={!isEditing || isUpdatingUser}
                  className="pl-10 h-11 text-sm bg-gray-50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthDate" className="text-sm md:text-base">
                {t("Pages.accountSettings.personalInfo.dateOfBirth")}
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal relative h-11 text-sm bg-gray-50",
                      !birthDate && "text-gray-500"
                    )}
                    disabled={!isEditing || isUpdatingUser}
                  >
                    <Calendar className="mr-2 h-4 w-4 text-gray-400" />
                    {birthDate ? (
                      format(birthDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <ShadcnCalendar
                    mode="single"
                    selected={birthDate}
                    captionLayout="dropdown"
                    onSelect={(date) =>
                      handleInputChange("birthDate", date as Date)
                    }
                    disabled={!isEditing || isUpdatingUser}
                  />
                </PopoverContent>
              </Popover>
            </div>
            {/* <div className="space-y-2">
              <Label htmlFor="gender">
                {t("Pages.accountSettings.personalInfo.gender")}
              </Label>
              <Select
                value={formData.gender || ""}
                onValueChange={(value) => handleInputChange("gender", value)}
                disabled={!isEditing || isUpdatingUser}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">
                    {t("Pages.accountSettings.personalInfo.genderOptions.male")}
                  </SelectItem>
                  <SelectItem value="FEMALE">
                    {t(
                      "Pages.accountSettings.personalInfo.genderOptions.female"
                    )}
                  </SelectItem>
                  <SelectItem value="OTHER">
                    {t(
                      "Pages.accountSettings.personalInfo.genderOptions.other"
                    )}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div> */}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end px-0">
          <div className="flex w-full sm:w-auto items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isUpdatingUser}
                  className="flex-1 sm:w-auto text-sm transition-none"
                >
                  {t("Common.cancel")}
                </Button>
                <Button
                  variant="default_black"
                  onClick={handleSave}
                  className="flex-1 sm:w-auto text-sm transition-none"
                  disabled={isUpdatingUser}
                >
                  {isUpdatingUser
                    ? t("Pages.accountSettings.personalInfo.saving")
                    : t("Pages.accountSettings.personalInfo.saveChanges")}
                </Button>
              </>
            ) : (
              <Button
                variant={"default_black"}
                onClick={() => {
                  setIsEditing(true);
                }}
                className="w-full sm:w-auto transition-none"
              >
                {t("Pages.accountSettings.personalInfo.editProfile")}
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
