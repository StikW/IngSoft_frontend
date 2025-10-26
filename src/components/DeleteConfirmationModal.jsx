// src/components/DeleteConfirmationModal.jsx
import React from 'react';
import './DeleteConfirmationModal.css';

const DeleteConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  isLoading = false 
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content delete-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Confirmar Eliminación</h3>
          <button className="close-btn" onClick={onClose} disabled={isLoading}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="warning-icon">⚠️</div>
          <p className="warning-message">{message}</p>
          {title && (
            <div className="item-to-delete">
              <strong>"{title}"</strong>
            </div>
          )}
          <p className="confirmation-text">
            Esta acción no se puede deshacer. ¿Estás seguro de que deseas continuar?
          </p>
        </div>
        
        <div className="modal-actions">
          <button 
            className="btn-cancel" 
            onClick={onClose}
            disabled={isLoading}
          >
            Cancelar
          </button>
          <button 
            className="btn-delete" 
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
