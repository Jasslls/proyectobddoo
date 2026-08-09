import connectDB from './src/config/db.js';
import Post from './src/models/Post.js';
import Pet from './src/models/Pet.js';
import User from './src/models/User.js';

async function run() {
    await connectDB();
    const user = await User.findOne();
    if (!user) {
        console.log("No user found");
        process.exit(1);
    }
    let pet = await Pet.findOne({ owner: user._id });
    if (!pet) {
        console.log("No pet found, creating one...");
        pet = await Pet.create({
            owner: user._id,
            name: "MockingDog",
            species: "perro",
            description: "A friendly test pup."
        });
    }
    console.log(`Using Pet: ${pet.name} (${pet._id})`);

    // Creating a new post associated to this pet
    const newPost = await Post.create({
        author: user._id,
        pet: pet._id,
        content: `Hola, soy ${pet.name}! Este es un post asociado a mi mascota.`
    });
    console.log(`Created Post with ID: ${newPost._id}, associated pet: ${newPost.pet}`);

    // Query 1: Direct Count
    const countDirect = await Post.countDocuments({ pet: pet._id });
    console.log(`Count direct on Post schema: ${countDirect}`);

    // Query 2: Via populated virtual posts
    const populatedPet = await Pet.findById(pet._id).populate('posts');
    console.log(`Count via populated virtual pets: ${populatedPet.posts?.length || 0}`);

    // Cleaning up the created test post to keep DB pristine
    await Post.deleteOne({ _id: newPost._id });
    console.log("Post cleaned up successfully.");

    process.exit(0);
}
run();
