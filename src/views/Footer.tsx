import React from "react";
import { Container } from "@/components/container";
import { Link } from "react-router-dom";
import { MainRoutes } from "@/lib/helper";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

interface SocialLinkProps {
    href: string;
    icon: React.ReactNode;
    hoverColor: string;
}

const SocialLink: React.FC<SocialLinkProps> = ({ href, icon, hoverColor }) => {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`hover:${hoverColor}`}
        > {icon} </a>
    );
};

interface FooterLinkProps {
    to: string;
    children: React.ReactNode;
}

const Footerlink: React.FC<FooterLinkProps> = ({ to, children }) => {
    return (
        <li>
            <Link 
                to={to} 
                className="hover:underline text-gray-300 hover:text-gray-100"
            > 
                {children} 
            </Link>
        </li>
    );
};

export const Footer = () => {
    return (
        <div className="w-full bg-black text-gray-300 py-8 hover:text-gray-100">
            <Container>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* first column: links */}
                    <div>
                        <h3 className="font-bold text-lg mb-4"> Quick Links </h3>
                        <ul className="space-y-2">
                            {MainRoutes.map((route) => (
                                <Footerlink key={route.href} to={route.href}>
                                    {route.label}
                                </Footerlink>
                            ))}
                        </ul>
                    </div>

                    {/* second column: about us */}
                    <div>
                        <h3 className="font-bold text-lg mb-4"> About Us </h3>
                        <p>
                            We are committed to helping you unlock your full potential with AI-powered tools. Our platform offers a wide range of resources to improve your interview skills and chances of success.
                        </p>
                    </div>

                    {/* third column: services */}
                    <div>
                        <h3 className="font-bold text-lg mb-4">Services</h3>
                        <ul>
                            <Footerlink to="/services/interview-prep">
                                Interview Preparation
                            </Footerlink>
                            <Footerlink to="/services/career-coaching">
                                Career Caoching
                            </Footerlink>
                            <Footerlink to="/services/resume-building">
                                Resume Building
                            </Footerlink>
                        </ul>
                    </div>

                    {/* fourth column: Address and social media */}
                    <div>
                        <h3 className="font-bold text-lg mb-4"> Contact Us </h3>
                        <p className="mb-4"> Hyderabad, Telangana, 502032 </p>
                        <div className="flex gap-4">
                            <SocialLink href="https://facebook.com" icon={<Facebook size={24} />} hoverColor="text-blue-500"/>
                            <SocialLink href="https://twitter.com" icon={<Twitter size={24} />} hoverColor="text-blue-400"/>
                            <SocialLink href="https://Instagram.com" icon={<Instagram size={24} />} hoverColor="text-pink-500"/>
                            <SocialLink href="https://Linkedin.com" icon={<Linkedin size={24} />} hoverColor="text-blue-700"/>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
};