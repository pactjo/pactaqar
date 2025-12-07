class FileManager {
    constructor(options = {}) {
        this.uploadUrl = options.uploadUrl || '/api/file-attachments/upload';
        this.listUrl = options.listUrl || '/api/file-attachments';
        this.deleteUrl = options.deleteUrl || '/api/file-attachments';
        this.entityType = options.entityType || null;
        this.entityId = options.entityId || null;
        this.attachmentType = options.attachmentType || 'general';
        this.onUploadComplete = options.onUploadComplete || function() {};
        this.onDelete = options.onDelete || function() {};
        this.maxFileSize = options.maxFileSize || 10 * 1024 * 1024;
        this.allowedTypes = options.allowedTypes || null;
    }

    init(dropZoneId, fileListId) {
        this.dropZone = document.getElementById(dropZoneId);
        this.fileList = document.getElementById(fileListId);
        
        if (this.dropZone) {
            this.setupDropZone();
        }
        
        if (this.fileList) {
            this.loadFiles();
        }
    }

    setupDropZone() {
        const input = this.dropZone.querySelector('input[type="file"]');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, () => {
                this.dropZone.classList.add('dragover');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, () => {
                this.dropZone.classList.remove('dragover');
            });
        });

        this.dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        });

        if (input) {
            input.addEventListener('change', (e) => {
                this.handleFiles(e.target.files);
            });
        }

        this.dropZone.addEventListener('click', () => {
            if (input) input.click();
        });
    }

    handleFiles(files) {
        [...files].forEach(file => {
            if (this.validateFile(file)) {
                this.uploadFile(file);
            }
        });
    }

    validateFile(file) {
        if (file.size > this.maxFileSize) {
            this.showError(`File "${file.name}" is too large. Maximum size is ${this.formatFileSize(this.maxFileSize)}.`);
            return false;
        }

        if (this.allowedTypes && !this.allowedTypes.includes(file.type)) {
            this.showError(`File type "${file.type}" is not allowed.`);
            return false;
        }

        return true;
    }

    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('attachment_type', this.attachmentType);
        
        if (this.entityType) {
            formData.append('entity_type', this.entityType);
        }
        if (this.entityId) {
            formData.append('entity_id', this.entityId);
        }

        const progressItem = this.createProgressItem(file.name);

        try {
            const response = await fetch(this.uploadUrl, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.removeProgressItem(progressItem);
                this.addFileToList(data.attachment);
                this.onUploadComplete(data.attachment);
                this.showSuccess(`"${file.name}" uploaded successfully.`);
            } else {
                this.removeProgressItem(progressItem);
                this.showError(data.error || 'Upload failed');
            }
        } catch (error) {
            this.removeProgressItem(progressItem);
            this.showError('Upload failed: ' + error.message);
        }
    }

    createProgressItem(filename) {
        if (!this.fileList) return null;

        const item = document.createElement('div');
        item.className = 'file-preview-item uploading';
        item.innerHTML = `
            <div class="file-icon">
                <i class="bi bi-cloud-upload text-primary"></i>
            </div>
            <div class="file-name">${filename}</div>
            <div class="progress mt-2" style="height: 4px;">
                <div class="progress-bar progress-bar-striped progress-bar-animated" style="width: 100%"></div>
            </div>
        `;
        this.fileList.prepend(item);
        return item;
    }

    removeProgressItem(item) {
        if (item) {
            item.remove();
        }
    }

    addFileToList(attachment) {
        if (!this.fileList) return;

        const icon = this.getFileIcon(attachment.filename);
        const item = document.createElement('div');
        item.className = 'file-preview-item';
        item.dataset.id = attachment.id;
        item.innerHTML = `
            <div class="file-actions">
                <button type="button" class="btn btn-sm btn-outline-danger delete-btn" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
            ${this.isImageFile(attachment.filename) ? 
                `<img src="${attachment.url}" alt="${attachment.filename}">` :
                `<div class="file-icon">${icon}</div>`
            }
            <div class="file-name" title="${attachment.filename}">${attachment.filename}</div>
            <div class="text-center">
                <a href="${attachment.url}" target="_blank" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-download"></i>
                </a>
            </div>
        `;

        const deleteBtn = item.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.confirmDelete(attachment.id, item);
        });

        this.fileList.prepend(item);
    }

    async loadFiles() {
        if (!this.fileList) return;

        let url = this.listUrl;
        const params = new URLSearchParams();
        
        if (this.entityType) params.append('entity_type', this.entityType);
        if (this.entityId) params.append('entity_id', this.entityId);
        if (this.attachmentType) params.append('attachment_type', this.attachmentType);
        
        if (params.toString()) {
            url += '?' + params.toString();
        }

        try {
            const response = await fetch(url);
            const files = await response.json();
            
            this.fileList.innerHTML = '';
            files.forEach(file => {
                this.addFileToList({
                    id: file.id,
                    filename: file.filename,
                    url: file.url,
                    size: file.size
                });
            });
        } catch (error) {
            console.error('Failed to load files:', error);
        }
    }

    confirmDelete(attachmentId, item) {
        if (confirm('Are you sure you want to delete this file?')) {
            this.deleteFile(attachmentId, item);
        }
    }

    async deleteFile(attachmentId, item) {
        try {
            const response = await fetch(`${this.deleteUrl}/${attachmentId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                item.remove();
                this.onDelete(attachmentId);
                this.showSuccess('File deleted successfully.');
            } else {
                this.showError(data.error || 'Delete failed');
            }
        } catch (error) {
            this.showError('Delete failed: ' + error.message);
        }
    }

    getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const iconMap = {
            'pdf': '<i class="bi bi-file-pdf text-danger"></i>',
            'doc': '<i class="bi bi-file-word text-primary"></i>',
            'docx': '<i class="bi bi-file-word text-primary"></i>',
            'xls': '<i class="bi bi-file-excel text-success"></i>',
            'xlsx': '<i class="bi bi-file-excel text-success"></i>',
            'ppt': '<i class="bi bi-file-ppt text-warning"></i>',
            'pptx': '<i class="bi bi-file-ppt text-warning"></i>',
            'zip': '<i class="bi bi-file-zip text-secondary"></i>',
            'rar': '<i class="bi bi-file-zip text-secondary"></i>',
            'txt': '<i class="bi bi-file-text text-muted"></i>',
            'csv': '<i class="bi bi-file-spreadsheet text-success"></i>',
            'jpg': '<i class="bi bi-file-image text-info"></i>',
            'jpeg': '<i class="bi bi-file-image text-info"></i>',
            'png': '<i class="bi bi-file-image text-info"></i>',
            'gif': '<i class="bi bi-file-image text-info"></i>',
            'webp': '<i class="bi bi-file-image text-info"></i>'
        };
        return iconMap[ext] || '<i class="bi bi-file-earmark text-secondary"></i>';
    }

    isImageFile(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
    }

    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    showError(message) {
        this.showToast(message, 'danger');
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
        toast.style.zIndex = '9999';
        toast.innerHTML = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

window.FileManager = FileManager;
