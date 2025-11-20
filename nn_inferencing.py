import os
import cv2
import numpy as np
import tensorflow as tf
from tensorflow import keras
import argparse
import sys
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

def create_circular_mask(size):
    """Create a circular mask for the given size"""
    mask = np.zeros((size, size), dtype=np.uint8)
    center = size // 2
    radius = size // 2
    cv2.circle(mask, (center, center), radius, 255, -1)
    return mask

def make_image_circular(image_path, output_size=256):
    """Convert an image to circular format with uniform size"""
    # Read image
    img = cv2.imread(image_path)
    if img is None:
        print(f"Error: Could not read image {image_path}")
        return None, None
    
    # Convert to RGB
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Resize to square while maintaining aspect ratio
    h, w = img_rgb.shape[:2]
    size = min(h, w)
    
    # Crop to square from center
    start_h = (h - size) // 2
    start_w = (w - size) // 2
    img_square = img_rgb[start_h:start_h + size, start_w:start_w + size]
    
    # Resize to output size
    img_resized = cv2.resize(img_square, (output_size, output_size))
    
    # Create circular mask
    mask = create_circular_mask(output_size)
    
    # Apply mask
    img_circular = img_resized.copy()
    img_circular[mask == 0] = [255, 255, 255]  # White background
    
    return img_resized, img_circular

def preprocess_image_for_nn(image, img_size=256):
    """Preprocess image for neural network input"""
    # Resize if needed
    if image.shape[:2] != (img_size, img_size):
        image = cv2.resize(image, (img_size, img_size))
    
    # Normalize to [0, 1]
    image = image.astype(np.float32) / 255.0
    
    # Add batch dimension
    image = np.expand_dims(image, axis=0)
    
    return image

def load_models():
    """Load all trained neural network models"""
    models = {}
    
    # Model files (both .h5 and .tflite)
    model_files = {
        # 'Simple CNN': 'simple_cnn_model.h5',
        # 'Deep CNN': 'deep_cnn_model.h5',
        # 'ResNet-like': 'resnet_like_model.h5',
        # 'AlexNet-like': 'alexnet_like_model.h5',
        # 'VGG-like': 'vgg_like_model.h5',
        # 'GoogleNet-like': 'googlenet_like_model.h5',
        # 'MobileNet-like': 'mobilenet_like_model.h5',
        # 'ResNet50 Transfer': 'resnet50_transfer_model.h5',
        # 'VGG16 Transfer': 'vgg16_transfer_model.h5',
        'MobileNet Transfer': 'mobilenet_transfer_model.h5'
    }
    
    tflite_files = {
        # 'Simple CNN': 'simple_cnn_model.tflite',
        # 'Deep CNN': 'deep_cnn_model.tflite',
        # 'ResNet-like': 'resnet_like_model.tflite',
        # 'AlexNet-like': 'alexnet_like_model.tflite',
        # 'VGG-like': 'vgg_like_model.tflite',
        # 'GoogleNet-like': 'googlenet_like_model.tflite',
        # 'MobileNet-like': 'mobilenet_like_model.tflite',
        # 'ResNet50 Transfer': 'resnet50_transfer_model.tflite',
        # 'VGG16 Transfer': 'vgg16_transfer_model.tflite',
        'MobileNet Transfer': 'mobilenet_transfer_model.tflite'
    }
    
    # Load .h5 models
    for name, filename in model_files.items():
        if os.path.exists(filename):
            try:
                model = keras.models.load_model(filename)
                models[name] = {
                    'model': model,
                    'type': 'h5',
                    'filename': filename
                }
                print(f"✓ {name} (.h5) loaded successfully")
            except Exception as e:
                print(f"✗ Error loading {name} (.h5): {str(e)}")
        else:
            print(f"✗ {filename} not found")
    
    # Load .tflite models
    for name, filename in tflite_files.items():
        if os.path.exists(filename):
            try:
                interpreter = tf.lite.Interpreter(model_path=filename)
                interpreter.allocate_tensors()
                models[f"{name} (TFLite)"] = {
                    'interpreter': interpreter,
                    'type': 'tflite',
                    'filename': filename
                }
                print(f"✓ {name} (.tflite) loaded successfully")
            except Exception as e:
                print(f"✗ Error loading {name} (.tflite): {str(e)}")
        else:
            print(f"✗ {filename} not found")
    
    if not models:
        print("✗ No models found. Please train models first.")
        return None
    
    return models

def predict_with_h5_model(model, image):
    """Predict using .h5 model"""
    predictions = model.predict(image, verbose=0)
    return predictions[0]

def predict_with_tflite_model(interpreter, image):
    """Predict using .tflite model"""
    # Get input and output tensors
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    # Set input tensor
    interpreter.set_tensor(input_details[0]['index'], image)
    
    # Run inference
    interpreter.invoke()
    
    # Get output
    predictions = interpreter.get_tensor(output_details[0]['index'])
    return predictions[0]

def predict_single_image(image_path, models):
    """Predict class for a single image using all models"""
    print(f"\n=== Predicting for: {os.path.basename(image_path)} ===")
    
    # Create test directory
    os.makedirs('test', exist_ok=True)
    
    # Process image
    img_square, img_circular = make_image_circular(image_path)
    if img_square is None:
        return None
    
    # Save processed images
    base_name = Path(image_path).stem
    cv2.imwrite(f'test/{base_name}_square.png', cv2.cvtColor(img_square, cv2.COLOR_RGB2BGR))
    cv2.imwrite(f'test/{base_name}_circular.png', cv2.cvtColor(img_circular, cv2.COLOR_RGB2BGR))
    print(f"✓ Processed images saved to test/ folder")
    
    # Preprocess for neural network
    img_processed = preprocess_image_for_nn(img_circular)
    
    # Predict with all models
    predictions = {}
    
    for name, model_info in models.items():
        try:
            if model_info['type'] == 'h5':
                pred_proba = predict_with_h5_model(model_info['model'], img_processed)
            elif model_info['type'] == 'tflite':
                pred_proba = predict_with_tflite_model(model_info['interpreter'], img_processed)
            else:
                continue
            
            # Get prediction
            pred_class = np.argmax(pred_proba)
            confidence = np.max(pred_proba)
            
            predictions[name] = {
                'prediction': pred_class,
                'class': 'NBH' if pred_class == 1 else 'NB',
                'confidence': confidence,
                'probabilities': pred_proba
            }
            
        except Exception as e:
            print(f"✗ Error predicting with {name}: {str(e)}")
            continue
    
    return predictions

def display_results(predictions):
    """Display prediction results in a formatted way"""
    print("\n" + "="*80)
    print("NEURAL NETWORK PREDICTION RESULTS")
    print("="*80)
    
    for name, result in predictions.items():
        pred_class = result['class']
        confidence = result['confidence']
        prob_nb = result['probabilities'][0]
        prob_nbh = result['probabilities'][1]
        
        print(f"\n{name}:")
        print(f"  Prediction: {pred_class}")
        print(f"  Confidence: {confidence:.4f}")
        print(f"  Probabilities: NB={prob_nb:.4f}, NBH={prob_nbh:.4f}")
    
    # Summary
    print("\n" + "-"*80)
    print("SUMMARY:")
    
    nb_predictions = sum(1 for r in predictions.values() if r['class'] == 'NB')
    nbh_predictions = sum(1 for r in predictions.values() if r['class'] == 'NBH')
    
    print(f"Models predicting NB: {nb_predictions}")
    print(f"Models predicting NBH: {nbh_predictions}")
    
    if nb_predictions > nbh_predictions:
        print("Majority prediction: NB")
    elif nbh_predictions > nb_predictions:
        print("Majority prediction: NBH")
    else:
        print("Tie in predictions")
    
    # Average confidence
    avg_confidence = np.mean([r['confidence'] for r in predictions.values()])
    print(f"Average confidence: {avg_confidence:.4f}")
    
    # Best model
    best_model = max(predictions.items(), key=lambda x: x[1]['confidence'])
    print(f"Best model: {best_model[0]} (confidence: {best_model[1]['confidence']:.4f})")

def compare_h5_vs_tflite(predictions):
    """Compare predictions between .h5 and .tflite models"""
    print("\n" + "-"*80)
    print("H5 vs TFLite COMPARISON:")
    
    # Group predictions by model name (without format)
    model_groups = {}
    for name, result in predictions.items():
        base_name = name.replace(' (TFLite)', '')
        if base_name not in model_groups:
            model_groups[base_name] = {}
        
        if '(TFLite)' in name:
            model_groups[base_name]['tflite'] = result
        else:
            model_groups[base_name]['h5'] = result
    
    # Compare each model
    for model_name, formats in model_groups.items():
        if 'h5' in formats and 'tflite' in formats:
            h5_result = formats['h5']
            tflite_result = formats['tflite']
            
            print(f"\n{model_name}:")
            print(f"  H5:      {h5_result['class']} (conf: {h5_result['confidence']:.4f})")
            print(f"  TFLite:  {tflite_result['class']} (conf: {tflite_result['confidence']:.4f})")
            
            # Check if predictions match
            if h5_result['class'] == tflite_result['class']:
                print(f"  ✓ Predictions match")
            else:
                print(f"  ✗ Predictions differ")
            
            # Confidence difference
            conf_diff = abs(h5_result['confidence'] - tflite_result['confidence'])
            print(f"  Confidence difference: {conf_diff:.4f}")

def main():
    """Main function for neural network inference"""
    parser = argparse.ArgumentParser(description='Buffalo Saliva Image Classification - Neural Network Inference')
    parser.add_argument('image_path', help='Path to the input image')
    parser.add_argument('--compare', action='store_true', help='Compare H5 vs TFLite predictions')
    
    args = parser.parse_args()
    
    # Check if image exists
    if not os.path.exists(args.image_path):
        print(f"Error: Image file '{args.image_path}' not found.")
        sys.exit(1)
    
    print("=== Buffalo Saliva Image Classification - Neural Network Inference ===")
    print("Loading trained neural network models...")
    
    # Load models
    models = load_models()
    if models is None:
        sys.exit(1)
    
    # Make prediction
    predictions = predict_single_image(args.image_path, models)
    if predictions is None:
        sys.exit(1)
    
    # Display results
    display_results(predictions)
    
    # Compare H5 vs TFLite if requested
    if args.compare:
        compare_h5_vs_tflite(predictions)
    
    print(f"\n✓ Neural network inference complete!")
    print(f"✓ Processed images saved in 'test/' folder")

if __name__ == "__main__":
    main()



