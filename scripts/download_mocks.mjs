import fs from 'fs';
import https from 'https';

const downloads = [
    {
        url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzc0YTZkYmYxMDkyNTQ3ZDBiOWQzODQwNzI0OTUzMzNkEgsSBxD6qMSesAUYAZIBJAoKcHJvamVjdF9pZBIWQhQxNzk0MjI4MjA3MzA0ODg2MDMwOQ&filename=&opi=96797242',
        path: 'stitch-mocks/Profile.html'
    },
    {
        url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2Y5ODYwZTYwY2ZjMDRkOTliYjc0MTZiZGQzY2U3YmUzEgsSBxD6qMSesAUYAZIBJAoKcHJvamVjdF9pZBIWQhQxNzk0MjI4MjA3MzA0ODg2MDMwOQ&filename=&opi=96797242',
        path: 'stitch-mocks/Training.html'
    }
];

downloads.forEach(dl => {
    const file = fs.createWriteStream(dl.path);
    https.get(dl.url, (response) => {
        response.pipe(file);
        file.on('finish', () => {
            file.close();
            console.log(`Downloaded ${dl.path}`);
        });
    }).on('error', (err) => {
        fs.unlink(dl.path);
        console.error(`Error downloading ${dl.path}: ${err.message}`);
    });
});
