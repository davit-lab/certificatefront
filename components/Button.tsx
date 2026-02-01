import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  className = '', 
  variant = 'primary',
  disabled = false
}) => {
  const baseStyles = "relative px-10 py-4 transition-all duration-300 active:scale-95 disabled:opacity-30 flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.4em] clip-path-button";
  
  const variants = {
    primary: "bg-white text-black hover:bg-cyber-cyan hover:text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]",
    secondary: "bg-transparent border border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan/10 shadow-[0_0_15px_rgba(0,242,254,0.2)]",
    outline: "border border-white/20 text-white hover:bg-white/5",
    ghost: "text-white/50 hover:text-white"
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
      style={{
        clipPath: 'polygon(5% 0, 100% 0, 100% 70%, 95% 100%, 0 100%, 0 30%)'
      }}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
};

export default Button;