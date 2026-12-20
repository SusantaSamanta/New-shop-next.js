'use client'
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from "sonner"
import axios, { AxiosError } from 'axios';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useRouter } from "next/navigation";


/// route : 3000/sign-in
const page = () => {

    const [errorMessage, setErrorMessage] = useState('');
    const [emailErrorMessage, setEmailErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();


    const signUpSchema = z.object({
        name: z.string().min(3, "Minimum 3 character require"),
        email: z.string().email("Enter a valid email"),
        password: z.string().min(6, "Password must be 6 character")
    });
    type formSchema = z.infer<typeof signUpSchema>;
    const form = useForm<formSchema>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
        }
    });




    const onSubmit = async (data: formSchema) => {
        if (isSubmitting) {
            return toast.warning("wait")
        }
        setIsSubmitting(true);
        try {
            const res = await axios.post('/api/sign-up', data);
            if (res.data.success) {
                toast.success(res.data.message);
                router.replace(`/verify/${encodeURIComponent(data.email)}`);
            }
            // console.log(res.data)
        } catch (error) {
            const apiError: any = error as AxiosError;
            console.log("User name checking error", apiError.response?.data.message ?? "error");
            if (apiError.response.data.message === "An user in this email already exist.") {
                setEmailErrorMessage(apiError.response.data.message);
            } else {
                setErrorMessage(apiError.response?.data.message ?? "Something unexpected error")
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            <div className='w-full h-screen flex items-center justify-center'>
                <div className='w-full h-full md:h-auto max-w-md rounded-2xl pt-16 md:p-6 p-4  shadow-xl border'>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <h1 className='mb-4 text-2xl font-bold text-center'>Sign up</h1>
                        <FieldSet>
                            <FieldLegend>Please signup</FieldLegend>
                            <FieldDescription>Enter all the details for registration</FieldDescription>

                            <FieldGroup>

                                <Controller name='name' control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor='name'>Enter username</FieldLabel>
                                            <Input {...field} id='name'
                                                placeholder='Susanta Samanta'
                                                aria-invalid={fieldState.invalid}
                                                onChange={(e) => {
                                                    setErrorMessage('');
                                                    field.onChange(e);
                                                }}
                                            />

                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}

                                        </Field>
                                    )}
                                />


                                <Controller name='email' control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor='email'>Enter email</FieldLabel>
                                            <Input {...field} id='email'
                                                placeholder='susanta@gmail.com'
                                                aria-invalid={fieldState.invalid}
                                                onChange={(e) => {
                                                    setEmailErrorMessage('');
                                                    setErrorMessage('');
                                                    field.onChange(e);
                                                }}
                                            />
                                            {emailErrorMessage ?
                                                <p className={`text-[14px] tracking-tight text-red-600`}>
                                                    {emailErrorMessage}
                                                </p>
                                                :
                                                fieldState.invalid && <FieldError errors={[fieldState.error]} />
                                            }
                                        </Field>
                                    )}
                                />


                                <Controller name='password' control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor='password'>Password</FieldLabel>
                                            <div className="relative">
                                                <Input {...field} id='password'
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder='•••••••'
                                                    aria-invalid={fieldState.invalid}
                                                    className="pr-11"
                                                    onChange={(e) => {
                                                        setErrorMessage('');
                                                        field.onChange(e);
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}

                                        </Field>
                                    )}
                                />
                            </FieldGroup>
                        </FieldSet>
                        <Field>
                            <Button type='submit'
                                disabled={isSubmitting}
                                className={`mt-6 mb-3 w-full py-5 disabled:bg-slate-500 disabled:cursor-not-allowed cursor-pointer`}>
                                {isSubmitting && <Loader2 className='animate-spin' />}Sign up
                            </Button>

                            {errorMessage &&
                                <p className={`text-[14px] tracking-tight text-red-600 mb-4 border-l-2 border-red-300 py-1 px-2 rounded-md bg-red-500/10`}>
                                    {errorMessage}
                                </p>
                            }
                        </Field>

                        <p className='text-center text-sm'>Already have account
                            <Link href={'/sign-in'} className='text-blue-700'> Login</Link>
                        </p>

                    </form>


                </div>
            </div >

        </>
    )
}

export default page