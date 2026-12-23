module.exports = {
    plugins: [
        require('cssnano')({
            options: {
                discardComments: { removeAll: true }
            }
        })
    ]
}
