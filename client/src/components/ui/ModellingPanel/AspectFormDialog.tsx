import React, { useState, useEffect } from 'react';
import { useAspects, AspectWithColors } from '@/hooks/useAspects';
import { createAspect, updateAspect } from '@/api/aspects';
import ColorPicker from '@/components/ui/Misc/ColorPicker';
import { Button } from '@/components/ui/Misc/button';
import { Input } from '@/components/ui/Misc/input';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/Misc/dialog';
import { buttonVariants } from '@/lib/config';

/**
 * Preview component showing how an aspect will look as Block/Terminal/Connector
 */
const AspectPreview: React.FC<{
    colorLight: string;
    foregroundLight: string;
}> = ({ colorLight, foregroundLight }) => {
    return (
        <div className="flex gap-4 items-center justify-center p-4 bg-gray-100 dark:bg-gray-800 rounded-md">
            {/* Block preview */}
            <div
                className="w-20 h-12 border-2 border-black flex items-center justify-center text-xs font-medium"
                style={{ backgroundColor: colorLight, color: foregroundLight }}
            >
                Block
            </div>
            {/* Terminal preview */}
            <div
                className="w-5 h-5 border border-black"
                style={{ backgroundColor: colorLight }}
                title="Terminal"
            />
            {/* Connector preview */}
            <div
                className="w-8 h-8 border border-black rounded-full"
                style={{ backgroundColor: colorLight }}
                title="Connector"
            />
        </div>
    );
};

interface AspectFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    aspect?: AspectWithColors;
    onSave: () => void;
}

/**
 * Dialog for creating or editing a custom aspect
 */
const AspectFormDialog: React.FC<AspectFormDialogProps> = ({ isOpen, onClose, aspect, onSave }) => {
    const [name, setName] = useState(aspect?.name || '');
    const [colorLight, setColorLight] = useState(aspect?.colorLight || '#00FF00');
    const [colorDark, setColorDark] = useState(aspect?.colorDark || '#00FF00');
    const [foregroundLight, setForegroundLight] = useState(aspect?.foregroundLight || '#000000');
    const [foregroundDark, setForegroundDark] = useState(aspect?.foregroundDark || '#000000');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const { addAspect, updateAspect: updateLocalAspect, getAllAspects } = useAspects();

    const isEditing = !!aspect;

    // Reset form when modal opens with new data
    useEffect(() => {
        if (isOpen) {
            setName(aspect?.name || '');
            setColorLight(aspect?.colorLight || '#00FF00');
            setColorDark(aspect?.colorDark || '#00FF00');
            setForegroundLight(aspect?.foregroundLight || '#000000');
            setForegroundDark(aspect?.foregroundDark || '#000000');
            setError('');
        }
    }, [isOpen, aspect]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Name is required');
            return;
        }

        if (name.trim().length < 2) {
            setError('Name must be at least 2 characters');
            return;
        }

        // Validate character restriction: only letters, numbers, spaces, and hyphens
        if (!/^[a-zA-Z0-9\s-]+$/.test(name.trim())) {
            setError('Name can only contain letters, numbers, spaces, and hyphens');
            return;
        }

        // Check for duplicate names
        const existingAspects = getAllAspects();
        const isDuplicate = existingAspects.some(
            a => a.name.toLowerCase() === name.trim().toLowerCase() && a.id !== aspect?.id
        );
        if (isDuplicate) {
            setError('An aspect with this name already exists');
            return;
        }

        setIsSubmitting(true);

        try {
            if (isEditing && aspect) {
                // Update existing aspect via server API
                const result = await updateAspect(aspect.id, {
                    name: name.trim(),
                    colorLight,
                    colorDark,
                    foregroundLight,
                    foregroundDark,
                });
                if (result) {
                    // Sync to local store
                    updateLocalAspect(aspect.id, result);
                    onSave();
                    onClose();
                } else {
                    setError('Failed to update aspect on server');
                }
            } else {
                // Create new aspect via server API
                const result = await createAspect({
                    name: name.trim(),
                    colorLight,
                    colorDark,
                    foregroundLight,
                    foregroundDark,
                });
                if (result) {
                    // Add to local store
                    addAspect(result);
                    onSave();
                    onClose();
                } else {
                    setError('Failed to create aspect on server');
                }
            }
        } catch (err) {
            setError('Failed to save aspect');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="bg-white dark:bg-navbar-dark max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-black dark:text-white">
                        {isEditing ? 'Edit Aspect' : 'Create New Aspect'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-black dark:text-white">
                            Name
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Safety, Control, Energy"
                            maxLength={30}
                            className="bg-white dark:bg-gray-800"
                        />
                    </div>

                    {/* Color Pickers */}
                    <div className="grid grid-cols-2 gap-4">
                        <ColorPicker
                            label="Light Mode Color"
                            value={colorLight}
                            onChange={setColorLight}
                        />
                        <ColorPicker
                            label="Dark Mode Color"
                            value={colorDark}
                            onChange={setColorDark}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <ColorPicker
                            label="Light Text Color"
                            value={foregroundLight}
                            onChange={setForegroundLight}
                        />
                        <ColorPicker
                            label="Dark Text Color"
                            value={foregroundDark}
                            onChange={setForegroundDark}
                        />
                    </div>

                    {/* Preview */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-black dark:text-white">
                            Preview
                        </label>
                        <AspectPreview
                            colorLight={colorLight}
                            foregroundLight={foregroundLight}
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            onClick={onClose}
                            className={buttonVariants.cancel}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className={buttonVariants.confirm}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AspectFormDialog;
