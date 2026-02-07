import React from 'react';

export default function SelectInput({ id, name, value, className = '', children, ...props }) {
    return (
        <select
            id={id}
            name={name || id}
            value={value}
            className={
                `border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm ` +
                className
            }
            {...props}
        >
            {children}
        </select>
    );
}