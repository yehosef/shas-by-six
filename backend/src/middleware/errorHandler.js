export const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
    
    if (err.type === 'validation') {
        return res.status(400).json({
            error: 'Validation Error',
            details: err.errors
        });
    }
    
    if (err.type === 'unauthorized') {
        return res.status(401).json({
            error: 'Unauthorized',
            message: err.message || 'Authentication required'
        });
    }
    
    if (err.type === 'forbidden') {
        return res.status(403).json({
            error: 'Forbidden',
            message: err.message || 'Access denied'
        });
    }
    
    if (err.type === 'notfound') {
        return res.status(404).json({
            error: 'Not Found',
            message: err.message || 'Resource not found'
        });
    }
    
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
};