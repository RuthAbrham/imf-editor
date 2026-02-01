import React, { useState } from 'react';
import { useAspects, AspectWithColors } from '@/hooks/useAspects';
import { deleteAspect } from '@/api/aspects';
import { Button } from '@/components/ui/Misc/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/Misc/dialog';
import { buttonVariants } from '@/lib/config';
import { AlertTriangle } from 'lucide-react';

interface AspectDeleteDialogProps {
    isOpen: boolean;
    onClose: () => void;
    aspect: AspectWithColors | null;
    isInUse: boolean;
    onConfirm: () => void;
}

/**
 * Delete confirmation dialog for custom aspects
 * Shows warning and disables delete button if aspect is in use
 */
const AspectDeleteDialog: React.FC<AspectDeleteDialogProps> = ({
    isOpen,
    onClose,
    aspect,
    isInUse,
    onConfirm
}) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const { removeAspect } = useAspects();

    const handleDelete = async () => {
        if (!aspect || isInUse) return;

        setIsDeleting(true);
        try {
            const success = await deleteAspect(aspect.id);
            if (success) {
                removeAspect(aspect.id);
                onConfirm();
                onClose();
            }
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="bg-white dark:bg-navbar-dark max-w-sm">
                <DialogHeader>
                    <DialogTitle className="text-black dark:text-white">
                        Delete Aspect
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Are you sure you want to delete <strong>"{aspect?.name}"</strong>?
                        This action cannot be undone.
                    </p>

                    {isInUse && (
                        <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-md">
                            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-yellow-700 dark:text-yellow-400">
                                This aspect is currently in use by one or more nodes.
                                Remove the aspect from all nodes before deleting.
                            </p>
                        </div>
                    )}
                </div>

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
                        disabled={isDeleting || isInUse}
                        title={isInUse ? 'Cannot delete aspect while in use' : 'Delete this aspect'}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AspectDeleteDialog;
