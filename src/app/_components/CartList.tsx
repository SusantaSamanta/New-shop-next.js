'use client'

import { ShoppingCart, ArrowLeft, Plus, Minus } from 'lucide-react'

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'

import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'
import EmptyCart from '@/components/ui/EmptyCart'


const CartList = () => {
    const { cartItems, isCartOpen, setIsCartOpen, increaseQuantity, decreaseQuantity } = useCart();


    return (
        <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
            {/* Trigger */}
            <SheetTrigger asChild>
                <button className="relative cursor-pointer">
                    <ShoppingCart className=" mt-1 md:mt-1" />
                    {
                        cartItems.length !== 0 &&
                        <span className="absolute -top-1 md:-top-1 -right-2 bg-green-600 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                            {cartItems.length}
                        </span>
                    }
                </button>
            </SheetTrigger>

            {/* Drawer */}
            <SheetContent
                side="right"
                className="w-full md:min-w-180 p-0  [&>button]:hidden"
            >
                {/* Header */}
                <SheetHeader className="bg-green-700 px-4 py-2">
                    <SheetTitle className="flex gap-4 text-white">
                        {/* Custom Close Button */}
                        <div className='border-2 dark:border-white p-[2] rounded-full cursor-pointer'
                            onClick={() => setIsCartOpen(false)}>
                            <ArrowLeft size={18} />
                        </div>
                        My Cart
                    </SheetTitle>
                </SheetHeader>
                <SheetDescription className='hidden'>Not need</SheetDescription>
                {/* Items */}
                <div className="flex flex-col h-full overflow-y-hidden ">

                    {
                        cartItems.length === 0 ?
                            <div className='flex-1'>
                                <EmptyCart />
                            </div>
                            :
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {cartItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3 rounded-2xl border bg-card p-3"
                                    >
                                        {/* Product Image */}
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            width={72}
                                            height={72}
                                            className="h-20 w-20 rounded-lg object-cover"
                                        />

                                        {/* Product Details */}
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-semibold">
                                                {item.name}
                                            </h3>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                ${item.price.toFixed(2)} / item
                                            </p>

                                            <p className="mt-1 text-sm font-bold">
                                                ${(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </div>

                                        {/* Quantity Controls */}
                                        <div
                                            className="flex h-10 min-w-20 sm:min-w-25 gap-1 items-center justify-between rounded-lg bg-green-700 px-2 text-white"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => decreaseQuantity(item.id)}
                                                aria-label="Decrease quantity"
                                                className="flex h-6 w-6 rounded-full items-center justify-center hover:bg-green-800/80 cursor-pointer"
                                            >
                                                <Minus size={15} strokeWidth={2.5} />
                                            </button>

                                            <span className="text-sm font-bold">
                                                {item.quantity}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => increaseQuantity(item)}
                                                aria-label="Increase quantity"
                                                className="flex h-6 w-6 rounded-full items-center justify-center hover:bg-green-800/80 cursor-pointer"
                                            >
                                                <Plus size={15} strokeWidth={2.5} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                    }


                    {/* Cart Summary Footer */}
                    {cartItems.length &&
                        <div className="shrink-0 border-t bg-background p-4 space-y-3">

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Total Items
                                </span>
                                <span className="font-medium">
                                    {cartItems.reduce((total, item) => total + item.quantity, 0)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span className="font-semibold">
                                    ${cartItems.reduce(
                                        (total, item) => total + item.price * item.quantity,
                                        0
                                    ).toFixed(2)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between border-t pt-3">
                                <span className="font-bold text-base">
                                    Total Amount
                                </span>
                                <span className="text-xl font-bold text-emerald-600">
                                    ${cartItems.reduce(
                                        (total, item) => total + item.price * item.quantity,
                                        0
                                    ).toFixed(2)}
                                </span>
                            </div>

                            <Button className="w-full bg-emerald-600 py-5 hover:bg-emerald-700">
                                Proceed to Checkout
                            </Button>
                        </div>
                    }
                </div>
            </SheetContent>
        </Sheet >
    )
}

export default CartList