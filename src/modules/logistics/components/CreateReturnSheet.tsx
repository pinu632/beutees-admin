import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { createReturn } from '@/modules/orders/store/returnSlice';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';
import { Plus, X } from 'lucide-react';

interface CreateReturnSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sellerOrderId: string | null;
}

export function CreateReturnSheet({ open, onOpenChange, sellerOrderId }: CreateReturnSheetProps) {
    const dispatch = useAppDispatch();
    const [reason, setReason] = useState('');
    const [description, setDescription] = useState('');
    const [images, setImages] = useState<string[]>(['']);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAddImage = () => {
        setImages([...images, '']);
    };

    const handleRemoveImage = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages.length ? newImages : ['']);
    };

    const handleImageChange = (index: number, value: string) => {
        const newImages = [...images];
        newImages[index] = value;
        setImages(newImages);
    };

    const handleSubmit = async () => {
        if (!sellerOrderId) {
            toast.error("No order selected");
            return;
        }
        if (!reason || !description) {
            toast.error("Please fill in all required fields");
            return;
        }

        const validImages = images.filter(img => img.trim() !== '');

        setIsSubmitting(true);
        try {
            await dispatch(createReturn({
                sellerOrderId,
                reason,
                description,
                images: validImages
            })).unwrap();

            toast.success("Return request created successfully");
            onOpenChange(false);
            // Reset form
            setReason('');
            setDescription('');
            setImages(['']);
        } catch (error: any) {
            toast.error(error.message || "Failed to create return request");
        } finally {
            setIsSubmitting(false);
        }
    };

    const RETURN_REASONS = [
        "Damaged Product",
        "Wrong Product Received",
        "Item Missing",
        "Quality Issue",
        "Size/Fit Issue",
        "Changed Mind",
        "Other"
    ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-md flex flex-col pt-6 overflow-y-auto">
                <SheetHeader className="mb-4">
                    <SheetTitle>Create Return Request</SheetTitle>
                    <SheetDescription>
                        Initiate a return for Order ID: <span className="font-mono text-xs">{sellerOrderId}</span>
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-6 flex-1">
                    <div className="space-y-2">
                        <Label htmlFor="reason">Reason for Return <span className="text-red-500">*</span></Label>
                        <Select value={reason} onValueChange={setReason}>
                            <SelectTrigger id="reason">
                                <SelectValue placeholder="Select a reason" />
                            </SelectTrigger>
                            <SelectContent>
                                {RETURN_REASONS.map((r) => (
                                    <SelectItem key={r} value={r}>{r}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description <span className="text-red-500">*</span></Label>
                        <Textarea
                            id="description"
                            placeholder="Please describe the issue in detail..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="space-y-3">
                        <Label>Proof Images (URLs)</Label>
                        {images.map((img, index) => (
                            <div key={index} className="flex gap-2">
                                <Input
                                    placeholder="https://example.com/image.jpg"
                                    value={img}
                                    onChange={(e) => handleImageChange(index, e.target.value)}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleRemoveImage(index)}
                                    disabled={images.length === 1 && index === 0 && !img}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={handleAddImage} className="w-full">
                            <Plus className="h-4 w-4 mr-2" /> Add Image URL
                        </Button>
                    </div>
                </div>

                <SheetFooter className="mt-6">
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Return'}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
