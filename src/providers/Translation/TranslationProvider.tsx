import { createContext, useContext } from "react";

// types
import { TranslationContextType, TranslationProviderPropsType } from "./types";

const TranslationContext = createContext<TranslationContextType | undefined>(
  undefined,
);

/**
 * Renders the TranslationProvider component.
 * @param props - props parameter.
 * @returns Function result.
 */
function TranslationProvider(props: TranslationProviderPropsType) {
  const { children, t, language } = props;
  const value: TranslationContextType = { t, language };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

/**
 * Provides the useTranslation hook.
 * @returns Translation context value with `t` and `language`.
 */
const useTranslation = (): TranslationContextType => {
  const context = useContext(TranslationContext);
  if (!context)
    throw new Error("translationContext must be used within a Provider");
  return context;
};

/**
 * Like `useTranslation`, but returns `undefined` outside a provider instead of
 * throwing, so a component can fall back to a default text.
 * @returns Translation context value, or undefined without a provider.
 */
const useOptionalTranslation = (): TranslationContextType | undefined =>
  useContext(TranslationContext);

export { TranslationProvider, useOptionalTranslation, useTranslation };
