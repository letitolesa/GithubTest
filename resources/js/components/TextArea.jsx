import React from 'react';

export default function TextArea({ id, name, value, className = '', rows = 3, ...props }) {
    return (
        <textarea
            id={id}
            name={name || id}
            value={value}
            rows={rows}
            className={
                `border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm ` +
                className
            }
            {...props}
        />
    );
}