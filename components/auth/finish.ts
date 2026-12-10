import type { useRouter } from "next/navigation";

type Router = ReturnType<typeof useRouter>;

/**
 * The navigate callback for signIn.finalize / signUp.finalize. Clerk may hand
 * back an absolute URL (Safari cookie refresh), which needs a full page load.
 */
export function navigateTo(router: Router, path: string) {
  return ({ decorateUrl }: { decorateUrl: (url: string) => string }) => {
    const url = decorateUrl(path);
    if (url.startsWith("http")) window.location.href = url;
    else router.push(url);
  };
}
