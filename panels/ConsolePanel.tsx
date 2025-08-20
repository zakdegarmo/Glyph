
import React, { useState, useRef, useEffect } from 'react';
import { LoadingIcon } from '../components/icons';

export interface ConsoleMessage {
    type: 'command' | 'response' | 'system' | 'error';
    text: string;
}

interface ConsolePanelProps {
    messages: ConsoleMessage[];
    onSendCommand: (command: string) => void;
    isProcessing: boolean;
}

export const ConsolePanel: React.FC<ConsolePanelProps> = ({ messages, onSendCommand, isProcessing }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isProcessing) {
            onSendCommand(input.trim());
            setInput('');
        }
    };
    
    const getMessageColor = (type: ConsoleMessage['type']) => {
        switch (type) {
            case 'command': return 'text-brand-primary';
            case 'response': return 'text-base-100';
            case 'system': return 'text-gray-400 italic';
            case 'error': return 'text-red-400';
            default: return 'text-white';
        }
    };

    const getMessagePrefix = (type: ConsoleMessage['type']) => {
        switch (type) {
            case 'command': return '>';
            case 'response': return '<';
            case 'system': return '#';
            case 'error': return '!';
            default: return '';
        }
    }

    return (
        <div className="h-[250px] flex-shrink-0 bg-bg-light border-t border-gray-700/50 flex flex-col p-2 font-mono text-sm">
            <div className="flex-grow overflow-y-auto pr-2">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start whitespace-pre-wrap ${getMessageColor(msg.type)}`}>
                        <span className="w-4 text-center select-none">{getMessagePrefix(msg.type)}</span>
                        <span className="flex-1">{msg.text}</span>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleFormSubmit} className="flex items-center mt-2 flex-shrink-0">
                <span className="text-brand-primary mr-2 select-none">&gt;</span>
                <input
                    type="text"
                    value={input}
                    onChange={handleInputChange}
                    disabled={isProcessing}
                    className="flex-grow bg-bg-dark border border-gray-700 rounded-md px-2 py-1 text-base-100 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    placeholder="Enter NLD command..."
                    autoComplete="off"
                />
                {isProcessing && <LoadingIcon />}
            </form>
        </div>
    );
};
