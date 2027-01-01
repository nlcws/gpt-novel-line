import {originalPathname} from "./portable-config";
export function usePathname(){return originalPathname(window.location.pathname)}
