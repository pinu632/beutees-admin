import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loginUser, clearError } from "../store/authSlice";
import beauteesLogo from "@/assets/beautees.png";

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { loading, error, isAuthenticated } = useAppSelector((state) => state.auth);
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    useEffect(() => {
        if (isAuthenticated) {
            navigate("/");
        }
    }, [isAuthenticated, navigate]);

    // Clear error when component unmounts
    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    const onSubmit = async (data: LoginForm) => {
        dispatch(loginUser(data));
    };

    return (
        <div className=" w-full flex items-center justify-center  p-4 font-sans relative overflow-hidden">
            {/* Background decoration */}
            {/* <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-3xl opacity-60"></div>
                <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] rounded-full bg-purple-100/50 blur-3xl opacity-60"></div>
                <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] rounded-full bg-pink-100/40 blur-3xl opacity-50"></div>
            </div> */}

            <div className="w-full max-w-[1000px] h-auto md:h-[600px] bg-card text-card-foreground rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col md:flex-row relative z-10 border border-border backdrop-blur-sm">

                {/* Left Side - Brand/Visual */}
                <div className="w-full md:w-1/2 bg-gray-900 relative flex flex-col items-center justify-center p-8 text-white overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800 z-0"></div>

                    {/* Abstract pattern overlay */}
                    <div className="absolute inset-0 opacity-10" style={{
                        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                        backgroundSize: '24px 24px'
                    }}></div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-48 h-12 mb-8 bg-white/10 rounded-lg backdrop-blur-md flex items-center justify-center p-2 hidden">
                            {/* Optional placeholder if image fails to load, but we have the image */}
                        </div>

                        <div className="mb-8 p-4 bg-white rounded-2xl shadow-xl">
                            <img
                                src={beauteesLogo}
                                alt="Beautees Logo"
                                className="w-32 h-auto object-contain"
                            />
                        </div>

                        <h2 className="text-3xl font-bold mb-4 tracking-tight">Welcome Back</h2>
                        <p className="text-gray-300 max-w-xs text-sm leading-relaxed text-center">
                            Access your admin dashboard to manage orders, inventory, and track your business growth.
                        </p>
                    </div>

                    <div className="absolute bottom-0 left-0 w-full p-4 mt-auto">
                        <p className="text-xs text-center text-gray-500">© 2024 Beautees. All rights reserved.</p>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-card">
                    <div className="mb-2">
                        <h1 className="text-2xl font-bold text-foreground font-sans">Sign In</h1>
                        <p className="text-muted-foreground text-sm mt-1">Please enter your details to continue.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-100 flex items-start space-x-3 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="shrink-0 text-red-500 mt-0.5">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                    <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-1.5 ml-1">Email Address</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <Mail className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    </div>
                                    <input
                                        {...register("email")}
                                        type="email"
                                        className="w-full pl-11 pr-4 py-3 bg-muted/50 border border-input rounded-xl focus:bg-background focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all duration-200 font-medium text-foreground placeholder-muted-foreground"
                                        placeholder="name@company.com"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-destructive text-xs mt-1.5 ml-1 font-medium">{errors.email.message}</p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5 ml-1">
                                    <label className="block text-sm font-semibold text-foreground">Password</label>
                                    <a href="#" className="text-xs font-semibold text-primary hover:text-primary/90 hover:underline">
                                        Forgot password?
                                    </a>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    </div>
                                    <input
                                        {...register("password")}
                                        type={showPassword ? "text" : "password"}
                                        className="w-full pl-11 pr-11 py-3 bg-muted/50 border border-input rounded-xl focus:bg-background focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all duration-200 font-medium text-foreground placeholder-muted-foreground"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground focus:outline-none"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-destructive text-xs mt-1.5 ml-1 font-medium">{errors.password.message}</p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 active:scale-[0.99]"
                        >
                            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                                {/* Optional Icon */}
                            </span>
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Signing in...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span>Sign In</span>
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-border text-center">
                        <p className="text-xs text-muted-foreground">
                            Secured by Augmentik Admin System
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
