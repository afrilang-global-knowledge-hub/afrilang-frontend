import { FaCamera } from "react-icons/fa6";
import Image from "next/image";
import { ChangeEvent } from "react";
import { cn } from "../../../lib/cn";
import { getNameInitials } from "../../../utils/functions/getNameInitials";

interface CustomAvatarProps {
  image?: string | null;
  disableFileUpload?: boolean;
  onFileChange?: (file: File) => void;
  isLoading?: boolean;
  className?: string;
  alt?: string;
  disabled?: boolean;
  labelClassName?: string;
  textClassName?: string;
  iconClassName?: string;
  showText?: boolean;
  text?: string;
  imageClassName?: string;
  isCurrentUser?: boolean;
  userFullName?: string;
  showUploadIcon?: boolean;
}

const CustomAvatar = ({
  image,
  disableFileUpload,
  onFileChange,
  isLoading = false,
  className = "",
  alt = "Avatar",
  showUploadIcon = true,
  disabled = false,
  labelClassName,
  textClassName,
  iconClassName,
  showText = true,
  text = "Upload",
  imageClassName,
  userFullName,
  isCurrentUser = false,
}: CustomAvatarProps) => {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileChange) {
      onFileChange(file);
    }
  };

  return (
    <div
      className={cn(
        "group relative flex justify-center duration-300 hover:opacity-95",
        className,
      )}
    >
      <label
        className={cn(
          "border-spacing-6 border border-dashed border-black",
          "text-divider-200 rounded-full bg-transparent uppercase",
          "flex h-[70px] w-[70px] cursor-pointer flex-col items-center justify-center",
          labelClassName,
        )}
      >
        {image && typeof image === "string" ? (
          <Image
            src={image}
            className={cn(
              "absolute h-full w-full rounded-full object-cover object-center",
              imageClassName,
              disabled ? "" : "group-hover:opacity-20",
            )}
            alt={alt}
            width={100}
            height={100}
          />
        ) : !isCurrentUser && userFullName ? (
          <div
            className={cn(
              "absolute h-full w-full justify-center rounded-full bg-gray-100 object-cover object-center text-center",
              imageClassName,
            )}
          >
            {getNameInitials(userFullName.trim() || "")}
          </div>
        ) : null}
        {showUploadIcon && (
          <>
            <FaCamera
              className={cn("size-[20px]", iconClassName, disableFileUpload && "hidden")}
            />
            {showText && !disableFileUpload && (
              <span className={cn("text-[14px]", textClassName)}>{text}</span>
            )}
          </>
        )}

        {!disableFileUpload && (
          <input
            disabled={isLoading || disabled}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*"
          />
        )}
      </label>
    </div>
  );
};

export default CustomAvatar;
