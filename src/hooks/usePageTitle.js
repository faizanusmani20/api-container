import { useEffect } from "react";
export function usePageTitle(t) {
  useEffect(() => { document.title = t ? t + " | API Container" : "API Container: find the right API"; }, [t]);
}
