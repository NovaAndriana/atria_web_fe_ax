import { useEffect, useState } from "react";

export const useIsMounted = () => {
  const [m, setM] = useState(false);

  useEffect(() => {
    setM(true);
  }, []);

  return m;
};
