import { NavLink, Outlet } from 'react-router';
// import {useLocation} from 'react-router';
import type { Theme } from '../GameResults';
// import { RadarSweep } from './RadarSweep';
// import { ImageSweep } from './ImageSweep';
import SonarPing from './SonarPing';
import { APP_TITLE } from '../pages/Home';
import { useRef, useState, useEffect } from 'react';



type LayoutProps = {
    title: string;
    theme: Theme;
    onToggleTheme: () => void;
    email: string;
    onSaveEmail: (email: string) => void;
};

const linkClassName = ({ isActive }: { isActive: boolean }) => (
    // min-h-11 (44px) keeps the links easy to tap on a phone
    `flex min-h-11 items-center rounded-lg px-4 ${
        isActive ? 'font-bold bg-primary text-primary-content' : 'hover:bg-base-200'
    }`
);


export const Layout: React.FC<LayoutProps> = ({
    title,
    theme,
    onToggleTheme,
    email,
    onSaveEmail,
}) => {
    const emailDialog = useRef<HTMLDialogElement | null>(null);
    const [emailInDialog, setEmailInDialog] = useState(email);

    useEffect(
        () => setEmailInDialog(email),
        [email],
    );
    return (
        <>
            <div className="border-b-2 border-primary">

                {/* three columns: empty | title | toggle, so the title stays centered */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 pt-3">
                    <span />
                    {
                        // the app name gets the full ship banner; other pages get a plain title
                        title === APP_TITLE
                            ? (
                                <div className="flex flex-col items-center">
                                    <p className="text-2xl sm:text-3xl font-serif text-center uppercase tracking-[0.2em] leading-tight">
                                        {title}
                                    </p>
                                </div>
                            )
                            : <p className="text-2xl sm:text-3xl font-serif text-center">{title}</p>
                    }
                    <div 
                            className="flex flex-row ml-auto gap-1"
                            >
                            {/* a real button, so the settings icon can be reached with
                                the keyboard and is announced by screen readers */}
                            <button
                                type="button"
                                className="btn btn-ghost btn-square btn-sm"
                                aria-label="Cloud sync email settings"
                                onClick={() => emailDialog.current?.showModal()}
                            >
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                strokeWidth={1.75} 
                                stroke="currentColor" 
                                className="size-7"
                                aria-hidden="true"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            </svg>
                            </button>
                    {/* daisyUI "swap": shows one icon when the box is unchecked
                        and the other when it's checked. Checked = dark. */}
                    <label className="swap swap-rotate justify-self-end">
                        <input
                            type="checkbox"
                            checked={theme === 'dark'}
                            onChange={onToggleTheme}
                            aria-label="Toggle dark theme"
                        />

                        {/* sun icon */}
                        <svg
                            className="swap-off h-8 w-8 fill-current"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                        >
                            <path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
                        </svg>

                        {/* moon icon */}
                        <svg
                            className="swap-on h-8 w-8 fill-current"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                        >
                            <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
                        </svg>
                    </label>
                </div>
                </div>
                <nav className="flex justify-center                 gap-2 p-3">
                                    <NavLink to="/" className={linkClassName}>🏠 Home</NavLink>
                                    <NavLink to="/setup" className={linkClassName}>⚙️ Setup</NavLink>
                                    <NavLink to="/play" className={linkClassName}>🎯 Play</NavLink>
                </nav>
            </div>
            <div className="p-3">
                <Outlet />
                {/* <div key={pathname} className="page-reveal"><Outlet /></div> */}
                {/* <ImageSweep /> */}
                <SonarPing />
                {/* <RadarSweep /> */}
            </div>
            <dialog
                ref={emailDialog}
                className="modal modal-bottom sm:modal-middle"
                // Runs however the dialog closes (Save, Enter, Esc, or a tap
                // outside). Resetting here means a cancelled edit doesn't
                // reappear the next time the dialog opens. After a save, the
                // effect above fills in the newly saved email.
                onClose={() => setEmailInDialog(email)}
            >
                <div className="modal-box">
                    <h3 className="font-bold text-lg">
                        Cloud sync email
                    </h3>
                    <p className="py-4">
                        Finished games are saved to the cloud under this email, so
                        they follow you to other devices. Leave it blank to keep
                        games on this device only.
                    </p>

                    {/* One form for the input and the Save button, so pressing
                        Enter in the input submits it the same way the button does.
                        method="dialog" closes the dialog on submit, with no page
                        reload. */}
                    <form
                        method="dialog"
                        onSubmit={() => onSaveEmail(emailInDialog.trim())}
                    >
                        <label className="label" htmlFor="cloud-email">
                            Email address
                        </label>
                        <input
                            id="cloud-email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            className="input input-bordered w-full mt-1"
                            placeholder="you@example.com"
                            value={emailInDialog}
                            onChange={(e) => setEmailInDialog(e.target.value)}
                        />
                        <div className="modal-action">
                            <button type="submit" className="btn btn-primary">
                                Save
                            </button>
                        </div>
                    </form>
                </div>

                {/* daisyUI's backdrop: a second dialog form covering the area
                    outside the box. Tapping it submits this form, which closes
                    the dialog without saving. */}
                <form method="dialog" className="modal-backdrop">
                    <button aria-label="Close without saving">close</button>
                </form>
            </dialog>
        </>
    );
};
