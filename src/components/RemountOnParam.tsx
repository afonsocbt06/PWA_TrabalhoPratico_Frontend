import React from 'react';
import { useParams } from 'react-router-dom';

interface Props {
  children: React.ReactNode;
  paramName?: string; // default: 'id'
}

/**
 * Wrapper that forces component remount when a URL parameter changes.
 * Usage: <RemountOnParam paramName="id"><DetalheObra /></RemountOnParam>
 */
export const RemountOnParam: React.FC<Props> = ({ children, paramName = 'id' }) => {
  const params = useParams();
  const paramValue = params[paramName];

  // Create a key that changes when the parameter value changes
  // Use window.location.href to catch both path and query param changes
  const key = `${paramName}-${paramValue}-${window.location.href}`;

  return <React.Fragment key={key}>{children}</React.Fragment>;
};