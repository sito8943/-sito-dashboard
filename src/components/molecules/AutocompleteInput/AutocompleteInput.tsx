// styles
import "./styles.css";

// components
import { Chip } from "@/components/atoms/Chip";
import { Close } from "@/components/atoms/SvgIcons";
import { IconButton } from "@/components/atoms/IconButton";
import { Option } from "@/components/atoms/SelectInput";
import { TextInput } from "@/components/atoms/TextInput";
// hooks
import { useDropdownPlacement } from "@/hooks/useDropdownPlacement";
import { useOptionalTranslation } from "@/providers/Translation";
// lib
import { classNames } from "@/lib";
import {
  ChangeEvent,
  FocusEvent as ReactFocusEvent,
  ForwardedRef,
  forwardRef,
  KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// types
import { AutocompleteInputPropsType } from "./types";

/**
 * Normalizes text for search comparisons: strips diacritics and lowercases.
 * @param text - Text to normalize
 */
const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Text input with autocomplete suggestions, supporting single and multiple selection.
 * @param props - Component props
 * @param ref - Forwarded ref to the underlying input element
 */
export const AutocompleteInput = forwardRef(function (
  props: AutocompleteInputPropsType,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const {
    state,
    value,
    onChange,
    options = [],
    name = "",
    id = "",
    label = "",
    containerClassName = "",
    inputContainerClassName = "",
    inputClassName = "",
    helperText = "",
    placeholder = "",
    multiple = false,
    autoSelectOnBlur = true,
    createOption,
    required = false,
    "aria-required": ariaRequired = false,
    onBlur,
    onFocus,
    ...rest
  } = props;

  const isAriaRequired =
    ariaRequired === true || String(ariaRequired).toLowerCase() === "true";
  const isRequired = required || isAriaRequired;
  const hasMultipleValue = multiple && Array.isArray(value) && value.length > 0;
  const shouldRequireInput = isRequired && !hasMultipleValue;

  const [inputValue, setInputValue] = useState("");

  // Sync the text from what the value shows, not from its identity: a parent
  // rebuilding an equal value object on every render must not wipe the text
  // the user is typing.
  const singleValue =
    !multiple && value && !Array.isArray(value) ? value : null;
  const selectedId = singleValue?.id;
  const selectedLabel = singleValue
    ? String(singleValue.value ?? singleValue.name ?? "")
    : "";

  useEffect(() => {
    setInputValue(selectedLabel);
  }, [selectedId, selectedLabel]);

  // Optional: rendering the input outside a TranslationProvider must keep
  // working; the empty message then falls back to English.
  const translation = useOptionalTranslation();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedSuggestionIndex, setHighlightedSuggestionIndex] =
    useState(-1);

  const getOptionLabel = useCallback(
    (option: Option) => String(option.value ?? option.name ?? ""),
    [],
  );

  const availableOptions = useMemo(
    () =>
      options.filter((option) => {
        if (Array.isArray(value) && value.length) {
          return !value.some((selected) => selected.id === option.id);
        }

        if (value && !Array.isArray(value)) {
          return value.id !== option.id;
        }

        return true;
      }),
    [options, value],
  );

  const suggestions = useMemo(() => {
    const normalizedInputValue = normalizeSearch(inputValue);
    return availableOptions.filter((option) =>
      normalizeSearch(getOptionLabel(option)).includes(normalizedInputValue),
    );
  }, [availableOptions, getOptionLabel, inputValue]);

  const trimmedInputValue = inputValue.trim();
  const canCreateOption = useMemo(() => {
    if (!createOption || !trimmedInputValue) return false;

    if (createOption.isExisting?.(trimmedInputValue)) return false;

    const normalizedInputValue = normalizeSearch(trimmedInputValue);
    const selectedOptions = Array.isArray(value) ? value : value ? [value] : [];
    const knownOptions = [...options, ...selectedOptions];

    return !knownOptions.some(
      (option) =>
        normalizeSearch(getOptionLabel(option).trim()) === normalizedInputValue,
    );
  }, [createOption, getOptionLabel, options, trimmedInputValue, value]);

  const suggestionCount = suggestions.length + (canCreateOption ? 1 : 0);

  useEffect(() => {
    if (!showSuggestions || !suggestionCount) {
      setHighlightedSuggestionIndex(-1);
      return;
    }
    setHighlightedSuggestionIndex(0);
  }, [showSuggestions, suggestionCount, suggestions]);

  const autocompleteRef = useRef<HTMLDivElement | null>(null);
  const valueInputRef = useRef<HTMLDivElement | null>(null);
  const suggestionsRef = useRef<HTMLUListElement | null>(null);
  const localInputRef = useRef<HTMLInputElement | null>(null);

  const suggestionsPlacement = useDropdownPlacement({
    anchorRef: valueInputRef,
    listRef: suggestionsRef,
    open: showSuggestions,
    contentKey: suggestionCount,
  });

  const showDeleteButton =
    !multiple &&
    !!value &&
    !Array.isArray(value) &&
    !!(value.value || value.name);

  const [threeDots, setThreeDots] = useState(false);
  const multipleValueRef = useRef<HTMLUListElement | null>(null);
  const measuredValueRef = useRef(value);
  const hasMeasuredValueRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        autocompleteRef.current &&
        !autocompleteRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setShowSuggestions(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  }, []);

  const handleSuggestionClick = useCallback(
    (suggestion?: Option, keepSuggestionsOpen = false) => {
      if (!suggestion) onChange(null);
      else {
        if (multiple) {
          setInputValue("");
          if (Array.isArray(value) && !!value.length)
            onChange([...value, suggestion]);
          else onChange([suggestion]);
        } else {
          setInputValue(String(suggestion.name ?? suggestion.value ?? ""));
          onChange(suggestion);
        }
      }
      setShowSuggestions(multiple && keepSuggestionsOpen);
    },
    [multiple, onChange, value],
  );

  const handleCreateOption = useCallback(() => {
    if (!createOption || !canCreateOption) return;

    createOption.onCreate(trimmedInputValue);
    setShowSuggestions(false);
  }, [canCreateOption, createOption, trimmedInputValue]);

  const findSuggestionMatchingInput = useCallback(
    (searchValue: string) => {
      const normalizedSearchValue = normalizeSearch(searchValue.trim());

      if (!normalizedSearchValue) return null;

      return (
        availableOptions.find(
          (option) =>
            normalizeSearch(getOptionLabel(option).trim()) ===
            normalizedSearchValue,
        ) ?? null
      );
    },
    [availableOptions, getOptionLabel],
  );

  const handleFocus = useCallback(
    (event: ReactFocusEvent<HTMLInputElement>) => {
      setShowSuggestions(true);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    (event: ReactFocusEvent<HTMLInputElement>) => {
      onBlur?.(event);

      if (
        autocompleteRef.current &&
        event.relatedTarget instanceof Node &&
        autocompleteRef.current.contains(event.relatedTarget)
      ) {
        return;
      }

      const matchedSuggestion = autoSelectOnBlur
        ? findSuggestionMatchingInput(event.currentTarget.value)
        : null;

      if (matchedSuggestion) {
        handleSuggestionClick(matchedSuggestion);
        return;
      }

      setShowSuggestions(false);
    },
    [
      autoSelectOnBlur,
      findSuggestionMatchingInput,
      handleSuggestionClick,
      onBlur,
    ],
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (!suggestionCount) {
        if (event.key === "Escape" && showSuggestions) {
          event.stopPropagation();
          setShowSuggestions(false);
        }
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!showSuggestions) {
          setShowSuggestions(true);
          setHighlightedSuggestionIndex(0);
          return;
        }
        setHighlightedSuggestionIndex((currentIndex) => {
          const baseIndex = currentIndex >= 0 ? currentIndex : 0;
          if (event.key === "ArrowDown") {
            return (baseIndex + 1 + suggestionCount) % suggestionCount;
          }
          return (baseIndex - 1 + suggestionCount) % suggestionCount;
        });
        return;
      }

      if (event.key === "Enter" && showSuggestions) {
        event.preventDefault();
        const index =
          highlightedSuggestionIndex >= 0 ? highlightedSuggestionIndex : 0;
        if (canCreateOption && index === suggestions.length) {
          handleCreateOption();
          return;
        }
        handleSuggestionClick(suggestions[index], true);
        return;
      }

      if (event.key === "Escape" && showSuggestions) {
        event.preventDefault();
        event.stopPropagation();
        setShowSuggestions(false);
      }
    },
    [
      handleSuggestionClick,
      handleCreateOption,
      canCreateOption,
      highlightedSuggestionIndex,
      showSuggestions,
      suggestionCount,
      suggestions,
    ],
  );

  const handleDeleteChip = useCallback(
    (index: number) => {
      if (!Array.isArray(value)) {
        onChange(null);
        return;
      }
      const newValue = value.filter((_, i) => i !== index);
      if (newValue.length) onChange(newValue);
      else onChange(null);
    },
    [onChange, value],
  );

  const handleTrimToFirst = useCallback(() => {
    if (!Array.isArray(value)) return;
    onChange([value[0]]);
  }, [onChange, value]);

  useLayoutEffect(() => {
    if (hasMeasuredValueRef.current && measuredValueRef.current === value) {
      return;
    }

    if (threeDots) {
      setThreeDots(false);
      return;
    }

    const valueWidth = multipleValueRef.current?.scrollWidth ?? 0;
    const parentWidth = autocompleteRef.current?.offsetWidth ?? 0;

    measuredValueRef.current = value;
    hasMeasuredValueRef.current = true;
    setThreeDots(valueWidth > parentWidth * 0.4);
  }, [threeDots, value]);

  return (
    <div
      className={classNames("autocomplete-input-container", containerClassName)}
      ref={autocompleteRef}
    >
      <div className="autocomplete-value-input-container" ref={valueInputRef}>
        <TextInput
          state={state}
          name={name}
          id={id}
          value={inputValue}
          onChange={handleChange}
          placeholder={placeholder}
          helperText={helperText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          label={label}
          containerClassName={classNames(
            "autocomplete-text-input",
            inputContainerClassName,
          )}
          inputClassName={classNames(
            showDeleteButton && "autocomplete-input-clearable",
            inputClassName,
          )}
          required={shouldRequireInput}
          aria-required={isRequired}
          ref={ref ?? localInputRef}
          {...rest}
        >
          {showDeleteButton && (
            <IconButton
              icon={<Close />}
              className="autocomplete-delete-button"
              onClick={(e) => {
                handleSuggestionClick();
                e.stopPropagation();
              }}
            />
          )}
          {/* Inside the field so chips center on the input, not on input + helper text */}
          {multiple && Array.isArray(value) && value.length ? (
            <ul ref={multipleValueRef} className="autocomplete-value-container">
              {!threeDots ? (
                value.map((selected: Option, i: number) => (
                  <li key={selected.id ?? selected.value ?? selected.name}>
                    <Chip
                      text={String(selected.value ?? selected.name)}
                      onDelete={(e) => {
                        handleDeleteChip(i);
                        e.stopPropagation();
                      }}
                    />
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Chip
                      text={value[0]?.value ?? value[0]?.name}
                      onDelete={(e) => {
                        handleDeleteChip(0);
                        e.stopPropagation();
                      }}
                    />
                  </li>
                  {value.length > 1 && (
                    <li>
                      <Chip
                        text={`+${value.length - 1}`}
                        onDelete={(e) => {
                          handleTrimToFirst();
                          e.stopPropagation();
                        }}
                      />
                    </li>
                  )}
                </>
              )}
            </ul>
          ) : null}
        </TextInput>
      </div>
      {showSuggestions && (
        <ul
          ref={suggestionsRef}
          className={classNames(
            "autocomplete-suggestions-container",
            suggestionsPlacement.side === "top" && "dropdown-opens-up",
          )}
          style={{
            width: autocompleteRef.current?.offsetWidth,
            ...suggestionsPlacement.style,
          }}
        >
          {suggestions.map((suggestion) => (
            <li
              className={classNames(
                "autocomplete-suggestion-item",
                suggestion.id === suggestions[highlightedSuggestionIndex]?.id
                  ? "highlighted"
                  : "",
              )}
              onMouseEnter={() =>
                setHighlightedSuggestionIndex(
                  suggestions.findIndex((item) => item.id === suggestion.id),
                )
              }
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                handleSuggestionClick(suggestion, true);
                e.stopPropagation();
              }}
              key={suggestion.id ?? suggestion.value ?? suggestion.name}
            >
              {suggestion.value ?? suggestion.name}
            </li>
          ))}
          {canCreateOption && createOption ? (
            <li
              className={classNames(
                "autocomplete-suggestion-item",
                "autocomplete-create-option",
                highlightedSuggestionIndex === suggestions.length
                  ? "highlighted"
                  : "",
              )}
              onMouseEnter={() =>
                setHighlightedSuggestionIndex(suggestions.length)
              }
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                handleCreateOption();
                event.stopPropagation();
              }}
            >
              {createOption.renderLabel(trimmedInputValue)}
            </li>
          ) : null}
          {suggestionCount === 0 ? (
            <li
              className="autocomplete-suggestion-item autocomplete-empty"
              role="option"
              aria-disabled="true"
              aria-selected="false"
              onMouseDown={(event) => event.preventDefault()}
            >
              {translation
                ? translation.t("_accessibility:components.autocomplete.empty")
                : "No options available"}
            </li>
          ) : null}
        </ul>
      )}
    </div>
  );
});
