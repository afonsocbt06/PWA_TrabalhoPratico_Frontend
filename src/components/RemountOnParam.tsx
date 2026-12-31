import React from 'react';
import { useParams, useLocation } from 'react-router-dom';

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
  const location = useLocation();
  const paramValue = params[paramName];

  // Create a key that changes when the parameter changes
  const key = `${paramName}-${paramValue}`;

  // Also include pathname to handle cases where param might not change but path does
  const pathKey = location.pathname;

  return <React.Fragment key={`${key}-${pathKey}`}>{children}</React.Fragment>;
};