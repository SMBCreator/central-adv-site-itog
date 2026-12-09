declare module "@animated-color-icons/lucide-react/*" {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

  export type AnimatedIconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
    size?: number;
    color?: string;
    primaryColor?: string;
    secondaryColor?: string;
    strokeWidth?: number;
    label?: string;
  };

  const Icon: ForwardRefExoticComponent<
    AnimatedIconProps & RefAttributes<SVGSVGElement>
  >;
  export default Icon;
}
