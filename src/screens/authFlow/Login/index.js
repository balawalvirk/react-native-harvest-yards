import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  BackHandler,
} from 'react-native';
import {appStyles} from '../../../services/utilities/appStyles';
import CustomTextInput from '../../../components/Textinputs';
import LottieView from 'lottie-react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Checkbox from '../../../components/Checkbox';
import Button from '../../../components/Button';
import {
  Email,
  HYlogo,
  HYlogowhite,
  Logo,
  MaskGroup19,
  User,
  animation,
  lock,
  login,
  Splash2,
} from '../../../services/utilities/assets';
import {SafeAreaView} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import {Loaders} from '../../../components';
export default function Login({navigation}) {
  const [checkboxChecked, setCheckboxChecked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    BackHandler.addEventListener('hardwareBackPress', backPressed);
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', backPressed);
    };
  }, []);
  const backPressed = () => {
    if (navigation.isFocused()) {
      BackHandler.exitApp();
    }
  };
  useEffect(() => {
    retrieveStoredCredentials();
  }, []);
  const retrieveStoredCredentials = async () => {
    try {
      const storedEmail = await AsyncStorage.getItem('email');
      const storedPassword = await AsyncStorage.getItem('password');

      if (storedEmail && storedPassword) {
        setEmail(storedEmail);
        setPassword(storedPassword);
        setCheckboxChecked(true);
      }
    } catch (error) {
      console.error('Error retrieving credentials from AsyncStorage:', error);
    }
  };

  const storeCredentials = async (email, password) => {
    try {
      await AsyncStorage.setItem('email', email);
      await AsyncStorage.setItem('password', password);
    } catch (error) {
      console.error('Error storing credentials in AsyncStorage:', error);
    }
  };
  const toggleCheckbox = () => {
    setCheckboxChecked(prevChecked => !prevChecked);
  };
  const handlearrow = () => {
    navigation.navigate('ResetPassword');
  };
  const isValidEmail = email => {
    // Implement your email validation logic
    return /\S+@\S+\.\S+/.test(email);
  };
  const capitalizeFirstLetter = string => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };
  const handleLogin = async () => {
    try {
      setLoading(true);
      

      const formattedEmail = capitalizeFirstLetter(email);

      // Validate if email is empty
      if (!email) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Email is required',
        });
        setLoading(false);
        return;
      }

      if (!formattedEmail || !isValidEmail(formattedEmail)) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Invalid email address',
        });
        setLoading(false);

        return;
      }
      // // Validate email
      // if (!email || !isValidEmail(email)) {
      //   Toast.show({
      //     type: 'error',
      //     text1: 'Error',
      //     text2: !email ? 'Email is required' : 'Invalid email address',
      //   });
      //   setLoading(false);
      //   return;
      // }

      // Validate password
      if (!password) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Password is required',
        });
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Password must be at least 6 characters',
        });
        setLoading(false);
        return;
      }

      const response = await auth().signInWithEmailAndPassword(
        email.trim().toLowerCase(),
        password,
      );

      // Additional logic after successful login, if needed
      // console.log('Login successful!', response);

      // Show success toast
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Login successful!',
      });
      if (checkboxChecked) {
        await storeCredentials(email.toLowerCase(), password);
      } else {
        // If "Remember Me" is unchecked, clear stored credentials
        await AsyncStorage.removeItem('email');
        await AsyncStorage.removeItem('password');
      }
      // Navigate to the next screen
      navigation.navigate('DrawerNavigation', {screen: 'FindFood'});
    } catch (error) {
      // console.error('Error logging in:', error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to log in. Please check your Email & Password',
      });
    } finally {
      setLoading(false); // Set loading to false regardless of success or error
    }
  };

  return (
    <View style={appStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={Splash2} style={[appStyles.logo, {marginTop:responsiveHeight(8)}]} />
        <Text style={appStyles.Accounttxt}>Login To Your Account</Text>
        {/* <Text style={appStyles.Entertxt}>Enter Your Email Address And Password</Text> */}
        <CustomTextInput
          label="Email Address"
          keyboardType="default"
          placeholder="example@email.com"
          placeholderMarginLeft={responsiveWidth(3)}
          responsiveMarginTop={5}
          source={Email}
          autoCapitalize={true}
          value={email.trim()}
          onChangeText={text => {
            setEmail(text), setPassword('');
          }}
        />
        <CustomTextInput
          label="Password"
          keyboardType="default"
          placeholder="Minimum 6 characters"
          placeholderMarginLeft={responsiveWidth(3)}
          responsiveMarginTop={7}
          value={password}
          onChangeText={text => setPassword(text)}
          TextinputWidth={responsiveWidth(67)}
          source={lock}
          showeye={true}
          secureTextEntry={true}
        />
        <View style={appStyles.rowContainer}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View>
              <Checkbox checked={checkboxChecked} onPress={toggleCheckbox} />
            </View>
            <Text onPress={toggleCheckbox} style={appStyles.rememberMeText}>
              Remember Me
            </Text>
          </View>
          <TouchableOpacity onPress={handlearrow}>
            <Text style={appStyles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={appStyles.Lubemeupcontainer}>
          <Button
            label="Login"
            customImageSource={login}
            customImageMarginRight={responsiveWidth(2)}
            onPress={handleLogin}
          />
        </TouchableOpacity>

        <View style={appStyles.loginbottomview}>
          {/* <Text style={appStyles.DontAccounttxt}>Don't have an account?</Text> */}
          <TouchableOpacity
            onPress={() => navigation.navigate('CreateAccount')}>
            <View style={appStyles.AccountView}>
              <Image source={User} style={appStyles.user} />
              <Text style={appStyles.CAtxt}>Create Account</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={{height: responsiveHeight(6)}} />

        {/* {loading && (
          <View style={appStyles.loadingContainer}>
            <LottieView
              source={animation}
              autoPlay
              loop
              style={appStyles.loadingAnimation}
            />
          </View>
        )} */}
        <Loaders.AbsolutePrimary isVisible={loading} />
      </ScrollView>
    </View>

    // <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    //   <Text
    //     onPress={() => console.log('Login.js')}
    //   >Login.js</Text>
    //   <CustomTextInput
    //     label="Email Address"
    //     keyboardType="default"
    //     placeholder="example@email.com"
    //     placeholderMarginLeft={responsiveWidth(3)}
    //     responsiveMarginTop={5}
    //     source={Email}
    //     autoCapitalize={true}
    //     value={email}
    //     onChangeText={(text) => setEmail(text)}
    //   />
    // </View>
  );
}
