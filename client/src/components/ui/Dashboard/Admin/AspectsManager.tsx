import React, { useState, useEffect } from 'react';
import { useAspects, AspectWithColors } from '@/hooks/useAspects';
import { createAspect, updateAspect, deleteAspect } from '@/api/aspects';
import ColorPicker from '@/components/ui/Misc/ColorPicker';
import { Button } from '@/components/ui/Misc/button';
import { Input } from '@/components/ui/Misc/input';
import { Plus, Pencil, Trash2 } from 'lucide-react';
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
    colorDark: string;
    foregroundLight: string;
    foregroundDark: string;
    name: string;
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

/**
 * Modal for creating or editing a custom aspect
 */
const AspectFormModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    aspect?: AspectWithColors;
    onSave: () => void;
}> = ({ isOpen, onClose, aspect, onSave }) => {
    const [name, setName] = useState(aspect?.name || '');
    const [colorLight, setColorLight] = useState(aspect?.colorLight || '#00FF00');
    const [colorDark, setColorDark] = useState(aspect?.colorDark || '#00FF00');
    const [foregroundLight, setForegroundLight] = useState(aspect?.foregroundLight || '#000000');
    const [foregroundDark, setForegroundDark] = useState(aspect?.foregroundDark || '#000000');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const { addAspect, updateAspect: updateLocalAspect } = useAspects();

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

        setIsSubmitting(true);

        try {
            if (isEditing && aspect) {
                const updated = await updateAspect(aspect.id, {
                    name: name.trim(),
                    colorLight,
                    colorDark,
                    foregroundLight,
                    foregroundDark,
                });
                if (updated) {
                    updateLocalAspect(aspect.id, updated);
                    onSave();
                    onClose();
                }
            } else {
                const created = await createAspect({
                    name: name.trim(),
                    colorLight,
                    colorDark,
                    foregroundLight,
                    foregroundDark,
                });
                if (created) {
                    addAspect(created);
                    onSave();
                    onClose();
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
                            colorDark={colorDark}
                            foregroundLight={foregroundLight}
                            foregroundDark={foregroundDark}
                            name={name || 'New Aspect'}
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

/**
 * Delete confirmation modal
 */
const DeleteConfirmModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    aspect: AspectWithColors | null;
    onConfirm: () => void;
}> = ({ isOpen, onClose, aspect, onConfirm }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const { removeAspect } = useAspects();

    const handleDelete = async () => {
        if (!aspect) return;

        setIsDeleting(true);
        const success = await deleteAspect(aspect.id);
        if (success) {
            removeAspect(aspect.id);
            onConfirm();
            onClose();
        }
        setIsDeleting(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="bg-white dark:bg-navbar-dark max-w-sm">
                <DialogHeader>
                    <DialogTitle className="text-black dark:text-white">
                        Delete Aspect
                    </DialogTitle>
                </DialogHeader>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Are you sure you want to delete <strong>"{aspect?.name}"</strong>?
                    This action cannot be undone.
                </p>

                <DialogFooter className="gap-2">
                    <Button
                        onClick={onClose}
                        className={buttonVariants.cancel}
                        disabled={isDeleting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDelete}
                        className={buttonVariants.danger}
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

/**
 * Main component for managing custom aspects in the admin dashboard
 */
const AspectsManager: React.FC = () => {
    const { customAspects, fetchAspects, isLoading } = useAspects();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedAspect, setSelectedAspect] = useState<AspectWithColors | null>(null);

    useEffect(() => {
        fetchAspects();
    }, [fetchAspects]);

    const handleEdit = (aspect: AspectWithColors) => {
        setSelectedAspect(aspect);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (aspect: AspectWithColors) => {
        setSelectedAspect(aspect);
        setIsDeleteOpen(true);
    };

    const handleCreate = () => {
        setSelectedAspect(null);
        setIsFormOpen(true);
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-black dark:text-white">
                    Custom Aspects
                </h2>
                <Button
                    onClick={handleCreate}
                    className={`${buttonVariants.confirm} flex items-center gap-2`}
                >
                    <Plus className="w-4 h-4" />
                    Create Aspect
                </Button>
            </div>

            {/* Table */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                        <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-black dark:text-white">
                                Name
                            </th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-black dark:text-white">
                                Light Color
                            </th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-black dark:text-white">
                                Dark Color
                            </th>
                            <th className="px-4 py-2 text-right text-sm font-medium text-black dark:text-white">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {isLoading ? (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                    Loading...
                                </td>
                            </tr>
                        ) : customAspects.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                    No custom aspects yet. Click "Create Aspect" to add one.
                                </td>
                            </tr>
                        ) : (
                            customAspects.map((aspect) => (
                                <tr key={aspect.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <td className="px-4 py-3 text-sm text-black dark:text-white font-medium">
                                        {aspect.name}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-6 h-6 rounded border border-black dark:border-white"
                                                style={{ backgroundColor: aspect.colorLight }}
                                            />
                                            <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                                {aspect.colorLight}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-6 h-6 rounded border border-black dark:border-white"
                                                style={{ backgroundColor: aspect.colorDark }}
                                            />
                                            <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                                {aspect.colorDark}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleEdit({ ...aspect, isBuiltIn: false })}
                                                className="p-1.5 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                                                title="Edit"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick({ ...aspect, isBuiltIn: false })}
                                                className="p-1.5 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Info about built-in aspects */}
            <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                Built-in aspects (Function, Product, Location, etc.) cannot be modified.
                Custom aspects created here are available to all users.
            </p>

            {/* Modals */}
            <AspectFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                aspect={selectedAspect ?? undefined}
                onSave={() => fetchAspects()}
            />

            <DeleteConfirmModal
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                aspect={selectedAspect}
                onConfirm={() => fetchAspects()}
            />
        </div>
    );
};

export default AspectsManager;
