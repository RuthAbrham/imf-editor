import React from 'react';

interface ColorPickerProps {
    value: string;
    onChange: (color: string) => void;
    label?: string;
}

/**
 * Simple color picker using native HTML color input.
 */
const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, label }) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value.toUpperCase());
    };

    return (
        <div className="flex flex-col gap-1">
            {label && (
                <label className="text-sm font-medium text-black dark:text-white">
                    {label}
                </label>
            )}
            <div className="flex items-center gap-2">
                <input
                    type="color"
                    value={value}
                    onChange={handleChange}
                    className="w-10 h-10 rounded border-2 border-gray-300 dark:border-gray-600 cursor-pointer bg-transparent"
                    style={{ padding: 0 }}
                />
                <span className="text-sm font-mono text-black dark:text-white">
                    {value.toUpperCase()}
                </span>
            </div>
        </div>
    );
};

export default ColorPicker;
