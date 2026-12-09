/* @vitest-environment jsdom */

import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { Option, AutocompleteInput, TranslationProvider } from "@/main";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

const options: Option[] = [
  { id: 1, name: "Apple" },
  { id: 2, name: "Banana" },
  { id: 3, name: "Cherry" },
];

const t = (key: string) =>
  key === "_accessibility:components.autocomplete.empty"
    ? "No options available"
    : key;

const Wrapper = ({ children }: { children: ReactNode }) => (
  <TranslationProvider t={t} language="en">
    {children}
  </TranslationProvider>
);

const render = (ui: ReactElement) => rtlRender(ui, { wrapper: Wrapper });

describe("AutocompleteInput", () => {
  it("selects a suggestion using arrow keys and Enter", () => {
    const Example = () => {
      const [value, setValue] = useState<Option | Option[] | null>(null);
      return (
        <>
          <AutocompleteInput
            id="autocomplete"
            label="Autocomplete"
            value={value}
            onChange={setValue}
            options={options}
          />
          {!Array.isArray(value) && (
            <p data-testid="value">{value?.name ?? ""}</p>
          )}
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete");
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByTestId("value")).toHaveTextContent("Banana");
  });

  it("disables native required once a value is selected in multiple mode", () => {
    const Example = () => {
      const [value, setValue] = useState<Option[] | null>(null);
      return (
        <AutocompleteInput
          id="autocomplete-required-multiple"
          label="Autocomplete"
          multiple
          required
          value={value}
          onChange={(nextValue) =>
            setValue(Array.isArray(nextValue) ? nextValue : null)
          }
          options={options}
        />
      );
    };

    render(<Example />);

    const input = screen.getByRole("textbox", { name: /autocomplete/i });
    expect(input).toHaveAttribute("required");

    fireEvent.focus(input);
    fireEvent.click(screen.getByText("Apple"));

    expect(input).not.toHaveAttribute("required");
  });

  it("allows selecting consecutive suggestions in multiple mode", () => {
    const Example = () => {
      const [value, setValue] = useState<Option[] | null>(null);
      return (
        <>
          <AutocompleteInput
            id="autocomplete-multiple"
            label="Autocomplete multiple"
            multiple
            value={value}
            onChange={(nextValue) =>
              setValue(Array.isArray(nextValue) ? nextValue : null)
            }
            options={options}
          />
          <p data-testid="value">
            {value?.map((option) => option.name).join(", ") ?? ""}
          </p>
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete multiple");
    fireEvent.focus(input);
    fireEvent.click(screen.getByText("Apple"));
    fireEvent.click(screen.getByText("Banana"));

    expect(screen.getByTestId("value")).toHaveTextContent("Apple, Banana");
    expect(screen.getByText("Cherry")).toBeInTheDocument();
  });

  it("selects the matching option on blur by default", () => {
    const Example = () => {
      const [value, setValue] = useState<Option | Option[] | null>(null);
      return (
        <>
          <AutocompleteInput
            id="autocomplete-blur"
            label="Autocomplete blur"
            value={value}
            onChange={setValue}
            options={options}
          />
          {!Array.isArray(value) && (
            <p data-testid="value">{value?.name ?? ""}</p>
          )}
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete blur");
    fireEvent.change(input, { target: { value: "banana" } });
    fireEvent.blur(input);

    expect(screen.getByTestId("value")).toHaveTextContent("Banana");
  });

  it("does not select on blur when autoSelectOnBlur is false", () => {
    const Example = () => {
      const [value, setValue] = useState<Option | Option[] | null>(null);
      return (
        <>
          <AutocompleteInput
            id="autocomplete-blur-disabled"
            label="Autocomplete blur disabled"
            value={value}
            onChange={setValue}
            options={options}
            autoSelectOnBlur={false}
          />
          {!Array.isArray(value) && (
            <p data-testid="value">{value?.name ?? ""}</p>
          )}
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete blur disabled");
    fireEvent.change(input, { target: { value: "banana" } });
    fireEvent.blur(input);

    expect(screen.getByTestId("value")).toHaveTextContent("");
  });

  it("offers creation when the typed value has no exact option match", () => {
    const onCreate = vi.fn();

    render(
      <AutocompleteInput
        id="autocomplete-create"
        label="Autocomplete create"
        value={null}
        onChange={() => undefined}
        options={options}
        createOption={{
          onCreate,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "  Dragon fruit  " } });

    fireEvent.click(screen.getByText('Create "Dragon fruit"'));

    expect(onCreate).toHaveBeenCalledOnce();
    expect(onCreate).toHaveBeenCalledWith("Dragon fruit");
  });

  it("does not offer creation when an exact option already exists", () => {
    render(
      <AutocompleteInput
        id="autocomplete-create-existing"
        label="Autocomplete create existing"
        value={null}
        onChange={() => undefined}
        options={options}
        createOption={{
          onCreate: () => undefined,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create existing");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: " apple " } });

    expect(screen.queryByText('Create "apple"')).not.toBeInTheDocument();
  });

  it("creates the typed option with Enter when no suggestion matches", () => {
    const onCreate = vi.fn();

    render(
      <AutocompleteInput
        id="autocomplete-create-keyboard"
        label="Autocomplete create keyboard"
        value={null}
        onChange={() => undefined}
        options={options}
        createOption={{
          onCreate,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create keyboard");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Dragon fruit" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onCreate).toHaveBeenCalledWith("Dragon fruit");
  });

  it("does not offer creation for a selected value missing from options", () => {
    render(
      <AutocompleteInput
        id="autocomplete-create-selected"
        label="Autocomplete create selected"
        value={{ id: 4, name: "Dragon fruit" }}
        onChange={() => undefined}
        options={options}
        createOption={{
          onCreate: () => undefined,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create selected");
    fireEvent.focus(input);

    expect(screen.queryByText('Create "Dragon fruit"')).not.toBeInTheDocument();
  });

  it("lets Escape propagate when there is nothing to close", () => {
    const onParentKeyDown = vi.fn();
    render(
      <div onKeyDown={onParentKeyDown}>
        <AutocompleteInput
          id="autocomplete"
          label="Autocomplete"
          value={null}
          onChange={() => {}}
          options={[]}
        />
      </div>,
    );

    fireEvent.keyDown(screen.getByLabelText("Autocomplete"), {
      key: "Escape",
    });

    expect(onParentKeyDown).toHaveBeenCalledTimes(1);
  });
  it("matches suggestions ignoring accents and case", () => {
    render(
      <AutocompleteInput
        id="autocomplete-accents"
        label="Autocomplete accents"
        value={null}
        onChange={() => undefined}
        options={[
          { id: 1, name: "ARRÒS AMB VERDURES" },
          { id: 2, name: "Café" },
        ]}
      />,
    );

    const input = screen.getByLabelText("Autocomplete accents");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "arros" } });

    expect(screen.getByText("ARRÒS AMB VERDURES")).toBeInTheDocument();
    expect(screen.queryByText("Café")).not.toBeInTheDocument();
  });

  it("does not offer creation when an option matches ignoring accents", () => {
    render(
      <AutocompleteInput
        id="autocomplete-create-accents"
        label="Autocomplete create accents"
        value={null}
        onChange={() => undefined}
        options={[{ id: 1, name: "Café" }]}
        createOption={{
          onCreate: () => undefined,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create accents");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "cafe" } });

    expect(screen.queryByText('Create "cafe"')).not.toBeInTheDocument();
  });

  it("auto-selects on blur when the input matches ignoring accents", () => {
    const onChange = vi.fn();

    render(
      <AutocompleteInput
        id="autocomplete-blur-accents"
        label="Autocomplete blur accents"
        value={null}
        onChange={onChange}
        options={[{ id: 1, name: "Café" }]}
      />,
    );

    const input = screen.getByLabelText("Autocomplete blur accents");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "cafe" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledWith({ id: 1, name: "Café" });
  });

  it("hides the create option when isExisting returns true", () => {
    const isExisting = vi.fn((inputValue: string) => inputValue === "rice");

    render(
      <AutocompleteInput
        id="autocomplete-create-is-existing"
        label="Autocomplete create is existing"
        value={null}
        onChange={() => undefined}
        options={[{ id: 1, name: "rice (Arròs)" }]}
        createOption={{
          onCreate: () => undefined,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
          isExisting,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete create is existing");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: " rice " } });

    expect(isExisting).toHaveBeenCalledWith("rice");
    expect(screen.queryByText('Create "rice"')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "pasta" } });

    expect(screen.getByText('Create "pasta"')).toBeInTheDocument();
  });

  it("leaves room for the delete button when a value is selected", () => {
    const { rerender } = render(
      <AutocompleteInput
        id="clearable"
        label="Clearable"
        value={null}
        onChange={() => {}}
        options={options}
      />,
    );
    const input = screen.getByLabelText("Clearable");
    expect(input.className).not.toContain("autocomplete-input-clearable");

    rerender(
      <AutocompleteInput
        id="clearable"
        label="Clearable"
        value={options[0]}
        onChange={() => {}}
        options={options}
      />,
    );
    expect(input.className).toContain("autocomplete-input-clearable");
  });

  it("keeps the typed text when the parent rebuilds an equal value", () => {
    const Example = () => {
      const [value, setValue] = useState<Option | null>(options[0]);
      const [, setTick] = useState(0);
      return (
        <>
          <AutocompleteInput
            id="autocomplete-rebuilt-value"
            label="Autocomplete"
            // New object with the same content on every render.
            value={value && { ...value }}
            onChange={(next) => setValue(Array.isArray(next) ? null : next)}
            options={options}
          />
          <button type="button" onClick={() => setTick((n) => n + 1)}>
            rerender
          </button>
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete");
    fireEvent.change(input, { target: { value: "Appl" } });
    fireEvent.click(screen.getByText("rerender"));

    expect(input).toHaveValue("Appl");
  });

  it("shows the new label when the selected value changes", () => {
    const Example = () => {
      const [value, setValue] = useState<Option | null>(options[0]);
      return (
        <>
          <AutocompleteInput
            id="autocomplete-changed-value"
            label="Autocomplete"
            value={value}
            onChange={(next) => setValue(Array.isArray(next) ? null : next)}
            options={options}
          />
          <button type="button" onClick={() => setValue(options[2])}>
            pick cherry
          </button>
        </>
      );
    };

    render(<Example />);

    const input = screen.getByLabelText("Autocomplete");
    fireEvent.change(input, { target: { value: "Appl" } });
    fireEvent.click(screen.getByText("pick cherry"));

    expect(input).toHaveValue("Cherry");
  });

  it("renders multiple-value chips inside the input field, not next to the helper text", () => {
    const { container } = render(
      <AutocompleteInput
        id="autocomplete-chips"
        label="Fruits"
        helperText="Pick some fruits"
        multiple
        value={[options[0]]}
        onChange={vi.fn()}
        options={options}
      />,
    );

    const chips = container.querySelector(".autocomplete-value-container");
    expect(chips).not.toBeNull();
    expect(chips?.closest(".text-input-field")).not.toBeNull();
    expect(
      screen.getByText("Pick some fruits").closest(".text-input-field"),
    ).toBeNull();
  });

  it("shows a non-interactive empty message when nothing matches", () => {
    const onChange = vi.fn();

    render(
      <AutocompleteInput
        id="autocomplete-empty"
        label="Autocomplete empty"
        value={null}
        onChange={onChange}
        options={options}
      />,
    );

    const input = screen.getByLabelText("Autocomplete empty");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "zzz" } });

    const empty = screen.getByText("No options available");
    expect(empty).toHaveClass("autocomplete-empty");
    expect(empty).toHaveAttribute("aria-disabled", "true");

    fireEvent.click(empty);
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("No options available")).toBeInTheDocument();
  });

  it("works without a TranslationProvider, with an English fallback", () => {
    rtlRender(
      <AutocompleteInput
        id="autocomplete-no-provider"
        label="Autocomplete no provider"
        value={null}
        onChange={vi.fn()}
        options={options}
      />,
    );

    const input = screen.getByLabelText("Autocomplete no provider");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "zzz" } });

    expect(screen.getByText("No options available")).toHaveClass(
      "autocomplete-empty",
    );
  });

  it("shows the create option instead of the empty message", () => {
    render(
      <AutocompleteInput
        id="autocomplete-empty-create"
        label="Autocomplete empty create"
        value={null}
        onChange={() => undefined}
        options={options}
        createOption={{
          onCreate: () => undefined,
          renderLabel: (inputValue) => `Create "${inputValue}"`,
        }}
      />,
    );

    const input = screen.getByLabelText("Autocomplete empty create");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "zzz" } });

    expect(screen.getByText('Create "zzz"')).toBeInTheDocument();
    expect(screen.queryByText("No options available")).not.toBeInTheDocument();
  });
});
