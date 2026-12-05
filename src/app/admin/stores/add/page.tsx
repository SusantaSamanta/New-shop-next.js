
import AddStoreForm from "@/app/_components/admin/store/AddStoreForm";

export default function AddStorePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold tracking-tight md:text-2xl">
                    Add Store
                </h1>
                <p className="text-muted-foreground">
                    Create a new store and assign a store manager.
                </p>
            </div>

            <AddStoreForm />
        </div>
    );
}
