"use client";

import { useDebounce } from "@uidotdev/usehooks";
import {
  useEffect,
  forwardRef,
  InputHTMLAttributes,
  useState,
  useImperativeHandle,
} from "react";
import { Input } from "@/components/ui/input";

// Define the shape of the functions we will expose to the parent
export interface DebouncedInputRef {
  clear: () => void;
  setValue: (value: string) => void;
}

export interface DebouncedInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  initialValue?: string;
  onDebouncedChange: (value: string) => void;
  debounceMs?: number;
}

export const DebouncedInput = forwardRef<
  DebouncedInputRef,
  DebouncedInputProps
>(
  (
    { onDebouncedChange, debounceMs = 400, initialValue = "", ...props },
    ref
  ) => {
    const [inputValue, setInputValue] = useState(initialValue);
    const debouncedValue = useDebounce(inputValue, debounceMs);

    useEffect(() => {
      onDebouncedChange(debouncedValue);
    }, [debouncedValue, onDebouncedChange]);

    useImperativeHandle(ref, () => ({
      clear() {
        setInputValue("");
      },
      setValue(value: string) {
        setInputValue(value);
      },
    }));

    return (
      <Input
        {...props}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />
    );
  }
);

DebouncedInput.displayName = "DebouncedInput";
